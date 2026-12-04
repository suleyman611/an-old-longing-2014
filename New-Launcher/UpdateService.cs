using System.Diagnostics;
using System.IO.Compression;
using System.Reflection;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace AnOldLonging.Launcher;

internal static class UpdateService
{
    private sealed record UpdateManifest(string version, string packageUrl, string sha256);

    public static async Task CheckAndApplyAsync(string manifestUrl, string websiteUrl)
    {
        if (!Uri.TryCreate(manifestUrl, UriKind.Absolute, out var manifestUri) ||
            manifestUri.Scheme != Uri.UriSchemeHttps) return;

        try
        {
            using var http = new HttpClient { Timeout = TimeSpan.FromMinutes(5) };
            var json = await http.GetStringAsync(manifestUri);
            var manifest = JsonSerializer.Deserialize<UpdateManifest>(json,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            if (manifest is null ||
                !Version.TryParse(manifest.version, out var remoteVersion) ||
                !Uri.TryCreate(manifest.packageUrl, UriKind.Absolute, out var packageUri) ||
                packageUri.Scheme != Uri.UriSchemeHttps ||
                string.IsNullOrWhiteSpace(manifest.sha256) ||
                !Regex.IsMatch(manifest.sha256, "^[a-fA-F0-9]{64}$")) return;

            var localVersion = Assembly.GetEntryAssembly()?.GetName().Version ?? new Version(1, 0, 0);
            if (remoteVersion <= localVersion) return;

            var root = AppContext.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);
            var temp = Path.Combine(Path.GetTempPath(), "AnOldLongingUpdate-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(temp);
            var archive = Path.Combine(temp, "update.zip");
            var payload = Path.Combine(temp, "payload");
            try
            {
                var bytes = await http.GetByteArrayAsync(packageUri);
                await File.WriteAllBytesAsync(archive, bytes);
                await using (var stream = File.OpenRead(archive))
                {
                    var actual = Convert.ToHexString(await SHA256.HashDataAsync(stream));
                    if (!actual.Equals(manifest.sha256, StringComparison.OrdinalIgnoreCase))
                        throw new InvalidDataException("Güncelleme SHA-256 doğrulaması başarısız.");
                }

                ZipFile.ExtractToDirectory(archive, payload);
                var executable = Path.Combine(root, "AnOldLongingLauncher.exe");
                if (!File.Exists(executable)) return;

                var script = Path.Combine(temp, "apply-update.ps1");
                var ps = """
param([int]$PidToWait,[string]$Source,[string]$Destination,[string]$Executable)
while (Get-Process -Id $PidToWait -ErrorAction SilentlyContinue) { Start-Sleep -Seconds 1 }
Get-ChildItem -LiteralPath $Source -Force | Where-Object { $_.Name -ne 'launcher.settings.json' } | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination $Destination -Recurse -Force
}
Start-Process -FilePath $Executable
Remove-Item -LiteralPath (Split-Path -Parent $Source) -Recurse -Force -ErrorAction SilentlyContinue
""";
                await File.WriteAllTextAsync(script, ps);
                var start = new ProcessStartInfo("powershell.exe")
                {
                    UseShellExecute = false,
                    CreateNoWindow = true
                };
                foreach (var arg in new[] { "-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", script,
                    "-PidToWait", Environment.ProcessId.ToString(), "-Source", payload, "-Destination", root, "-Executable", executable })
                    start.ArgumentList.Add(arg);
                Process.Start(start);
                Environment.Exit(0);
            }
            finally
            {
                // The helper owns the temporary folder after launch; otherwise clean it up.
                if (Process.GetProcessesByName("powershell").Length == 0)
                    try { Directory.Delete(temp, true); } catch { }
            }
        }
        catch
        {
            // Update failures must never prevent the player from opening the game.
        }
    }
}
