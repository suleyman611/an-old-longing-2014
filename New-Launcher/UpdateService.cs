using System.Diagnostics;
using System.IO.Compression;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;

namespace AnOldLonging.Launcher;

internal static class UpdateService
{
    private const string LatestReleaseApi = "https://api.github.com/repos/suleyman611/an-old-longing-2014/releases/latest";
    private const string PortableAssetName = "AnOldLonging-Windows-Portable.zip";

    private sealed record ReleaseAsset(string name, string browser_download_url, string? digest);
    private sealed record ReleaseInfo(string tag_name, bool prerelease, bool draft, ReleaseAsset[] assets);

    public static async Task CheckAndOfferAsync(IWin32Window owner)
    {
        using var client = new HttpClient { Timeout = TimeSpan.FromMinutes(3) };
        client.DefaultRequestHeaders.UserAgent.Add(new ProductInfoHeaderValue("AnOldLongingLauncher", "1.0"));
        client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));

        using var response = await client.GetAsync(LatestReleaseApi);
        if (!response.IsSuccessStatusCode)
        {
            if (response.StatusCode == System.Net.HttpStatusCode.NotFound) return; // No published release yet.
            response.EnsureSuccessStatusCode();
        }

        var release = await response.Content.ReadFromJsonAsync<ReleaseInfo>();
        if (release is null || release.draft || release.prerelease) return;
        if (!Version.TryParse(release.tag_name.TrimStart('v', 'V'), out var latest)) return;

        var current = typeof(UpdateService).Assembly.GetName().Version ?? new Version(1, 0, 0);
        if (latest <= current) return;

        var asset = release.assets.FirstOrDefault(a => a.name == PortableAssetName);
        if (asset is null || string.IsNullOrWhiteSpace(asset.digest) || !asset.digest.StartsWith("sha256:", StringComparison.OrdinalIgnoreCase))
        {
            MessageBox.Show(owner, "Yeni sürüm bulundu ancak doğrulanabilir SHA-256 dosyası yok. Güvenlik için güncelleme uygulanmadı.", "An Old Longing 2014 güncellemesi", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        var answer = MessageBox.Show(owner, $"Yeni sürüm {latest} bulundu. Şimdi indirip yüklemek ister misin?\n\nMevcut sürüm: {current}", "An Old Longing 2014 güncellemesi", MessageBoxButtons.YesNo, MessageBoxIcon.Information);
        if (answer != DialogResult.Yes) return;

        var tempRoot = Path.Combine(Path.GetTempPath(), "AnOldLongingUpdate-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(tempRoot);
        var archivePath = Path.Combine(tempRoot, PortableAssetName);
        try
        {
            using (var download = await client.GetAsync(asset.browser_download_url, HttpCompletionOption.ResponseHeadersRead))
            {
                download.EnsureSuccessStatusCode();
                await using var output = File.Create(archivePath);
                await download.Content.CopyToAsync(output);
            }

            await using (var stream = File.OpenRead(archivePath))
            {
                var hash = Convert.ToHexString(await SHA256.HashDataAsync(stream)).ToLowerInvariant();
                var expected = asset.digest["sha256:".Length..].ToLowerInvariant();
                if (!CryptographicOperations.FixedTimeEquals(System.Text.Encoding.ASCII.GetBytes(hash), System.Text.Encoding.ASCII.GetBytes(expected)))
                    throw new InvalidDataException("İndirilen güncellemenin SHA-256 doğrulaması başarısız.");
            }

            var stage = Path.Combine(tempRoot, "stage");
            Directory.CreateDirectory(stage);
            ZipFile.ExtractToDirectory(archivePath, stage, overwriteFiles: false);
            var launcherFile = Path.Combine(stage, "AnOldLongingLauncher.exe");
            if (!File.Exists(launcherFile) || !File.Exists(Path.Combine(stage, "launcher.settings.json")))
                throw new InvalidDataException("Güncelleme paketi gerekli launcher dosyalarını içermiyor.");

            var target = AppContext.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);
            var scriptPath = Path.Combine(tempRoot, "apply-update.ps1");
            var script = """
                param([string]$Target, [string]$Stage, [int]$ProcessId, [string]$TempRoot)
                $ErrorActionPreference = 'Stop'
                try {
                    Wait-Process -Id $ProcessId -ErrorAction SilentlyContinue
                    $Backup = "$Target.update-backup"
                    if (Test-Path $Backup) { Remove-Item $Backup -Recurse -Force }
                    Move-Item -LiteralPath $Target -Destination $Backup
                    try {
                        Move-Item -LiteralPath $Stage -Destination $Target
                        Start-Process -FilePath (Join-Path $Target 'AnOldLongingLauncher.exe')
                        Remove-Item -LiteralPath $Backup -Recurse -Force
                    } catch {
                        if (Test-Path $Target) { Remove-Item $Target -Recurse -Force }
                        Move-Item -LiteralPath $Backup -Destination $Target
                        throw
                    }
                } finally {
                    Remove-Item -LiteralPath $TempRoot -Recurse -Force -ErrorAction SilentlyContinue
                }
                """;
            await File.WriteAllTextAsync(scriptPath, script);
            var start = new ProcessStartInfo("powershell.exe")
            {
                UseShellExecute = true,
                Verb = "runas",
                CreateNoWindow = true,
                WindowStyle = ProcessWindowStyle.Hidden,
                ArgumentList = { "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", scriptPath, target, stage, Environment.ProcessId.ToString(), tempRoot }
            };
            Process.Start(start);
            Application.Exit();
        }
        catch (Exception ex)
        {
            try { Directory.Delete(tempRoot, recursive: true); } catch { }
            MessageBox.Show(owner, "Güncelleme uygulanamadı; mevcut kurulum korunmuştur.\n\n" + ex.Message, "Güncelleme hatası", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}
