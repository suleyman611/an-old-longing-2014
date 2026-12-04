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

        string? temp = null;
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
                !string.Equals(packageUri.Host, manifestUri.Host, StringComparison.OrdinalIgnoreCase) ||
                string.IsNullOrWhiteSpace(manifest.sha256) ||
                !Regex.IsMatch(manifest.sha256, "^[a-fA-F0-9]{64}$")) return;

            var localVersion = Assembly.GetEntryAssembly()?.GetName().Version ?? new Version(1, 0, 0);
            if (remoteVersion <= localVersion) return;

            var response = await http.GetAsync(packageUri, HttpCompletionOption.ResponseHeadersRead);
            response.EnsureSuccessStatusCode();
            if (response.Content.Headers.ContentLength is long length && length > 500L * 1024 * 1024)
                throw new InvalidDataException("Güncelleme paketi izin verilen boyutu aşıyor.");

            temp = Path.Combine(Path.GetTempPath(), "AnOldLongingUpdate-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(temp);
            var archive = Path.Combine(temp, "update.zip");
            var payload = Path.Combine(temp, "payload");
            await using (var source = await response.Content.ReadAsStreamAsync())
            await using (var target = new FileStream(archive, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                await source.CopyToAsync(target);
            }

            await using (var stream = File.OpenRead(archive))
            {
                var actual = Convert.ToHexString(await SHA256.HashDataAsync(stream));
                if (!actual.Equals(manifest.sha256, StringComparison.OrdinalIgnoreCase))
                    throw new InvalidDataException("Güncelleme SHA-256 doğrulaması başarısız.");
            }

            Directory.CreateDirectory(payload);
            using (var zip = ZipFile.OpenRead(archive))
            {
                foreach (var entry in zip.Entries)
                {
                    var destination = Path.GetFullPath(Path.Combine(payload, entry.FullName));
                    var prefix = Path.GetFullPath(payload) + Path.DirectorySeparatorChar;
                    if (!destination.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                        throw new InvalidDataException("Güncelleme arşivinde geçersiz dosya yolu var.");
                    if (string.IsNullOrEmpty(entry.Name))
                    {
                        Directory.CreateDirectory(destination);
                        continue;
                    }
                    Directory.CreateDirectory(Path.GetDirectoryName(destination)!);
                    entry.ExtractToFile(destination, overwrite: true);
                }
            }

            var root = AppContext.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);
            var executable = Path.Combine(root, "AnOldLongingLauncher.exe");
            if (!File.Exists(executable) || !File.Exists(Path.Combine(payload, "AnOldLongingLauncher.exe")))
                throw new InvalidDataException("Güncelleme paketi Launcher EXE dosyasını içermiyor.");

            var script = Path.Combine(temp, "apply-update.ps1");
            var ps = """
param([int]$PidToWait,[string]$Source,[string]$Destination,[string]$Executable,[string]$TempRoot)
while (Get-Process -Id $PidToWait -ErrorAction SilentlyContinue) { Start-Sleep -Seconds 1 }
Get-ChildItem -LiteralPath $Source -Force | Where-Object { $_.Name -ne 'launcher.settings.json' } | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination $Destination -Recurse -Force
}
Start-Process -FilePath $Executable
Start-Sleep -Seconds 2
Remove-Item -LiteralPath $TempRoot -Recurse -Force -ErrorAction SilentlyContinue
""";
            await File.WriteAllTextAsync(script, ps);
            var start = new ProcessStartInfo("powershell.exe")
            {
                UseShellExecute = false,
                CreateNoWindow = true
            };
            foreach (var arg in new[] { "-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", script,
                "-PidToWait", Environment.ProcessId.ToString(), "-Source", payload, "-Destination", root,
                "-Executable", executable, "-TempRoot", temp })
                start.ArgumentList.Add(arg);
            var helperProcess = Process.Start(start);
            if (helperProcess is null) throw new InvalidOperationException("Güncelleme yardımcı işlemi başlatılamadı.");
            Environment.Exit(0);
        }
        catch
        {
            // Update failures must never prevent the player from opening the game.
            if (temp is not null)
                try { Directory.Delete(temp, true); } catch { }
        }
    }
}
