using System.Diagnostics;
using System.Drawing.Drawing2D;
using System.Net;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text.Json;

namespace AnOldLonging.Launcher;

internal sealed class LauncherSettings
{
    public string GameTitle { get; set; } = "An Old Longing 2014";
    public string WebsiteUrl { get; set; } = "";
    public string AccountUrl { get; set; } = "";
    public string CommunityUrl { get; set; } = "";
    public string NewsUrl { get; set; } = "";
    public string ServerStatusUrl { get; set; } = "";
    public string UpdateManifestUrl { get; set; } = "https://github.com/suleyman611/an-old-longing-2014/releases/latest/download/launcher-manifest.json";
    public string GameExecutable { get; set; } = "../Windows-Client/SeaRetro.exe";
    public string GameArguments { get; set; } = "";
    public bool EnableAutoUpdate { get; set; } = true;
    public bool EnableGameLaunch { get; set; } = false;
    public bool LegacyEndpointsReplaced { get; set; } = false;
}

internal static class Program
{
    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new LauncherForm());
    }
}

internal sealed class LauncherForm : Form
{
    private readonly string settingsPath = Path.Combine(AppContext.BaseDirectory, "launcher.settings.json");
    private LauncherSettings settings = new();
    private readonly Label status = new();
    private readonly Button play = new();
    private readonly System.Windows.Forms.Timer pulse = new() { Interval = 5000 };
    private bool updateCheckCompleted;
    private bool updateInProgress;

    private static readonly Color Bg = Color.FromArgb(10, 18, 29);
    private static readonly Color Panel = Color.FromArgb(18, 32, 48);
    private static readonly Color Accent = Color.FromArgb(25, 174, 190);
    private static readonly Color Muted = Color.FromArgb(155, 177, 194);

    public LauncherForm()
    {
        Text = "An Old Longing 2014 | Launcher";
        MinimumSize = new Size(820, 560);
        Size = new Size(980, 650);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Bg;
        ForeColor = Color.White;
        Font = new Font("Segoe UI", 10F);
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        LoadSettings();
        BuildUi();
        UpdateLaunchState();
        pulse.Tick += async (_, _) => await RefreshServerStatus();
        pulse.Start();
        Shown += async (_, _) => { await CheckForUpdatesAsync(); await RefreshServerStatus(); };
    }

    private void BuildUi()
    {
        var header = new Panel { Dock = DockStyle.Top, Height = 112, BackColor = Color.FromArgb(7, 14, 23), Padding = new Padding(34, 20, 30, 12) };
        var title = new Label { Text = settings.GameTitle, Font = new Font("Segoe UI", 25, FontStyle.Bold), AutoSize = true, ForeColor = Color.White, Location = new Point(28, 18) };
        var subtitle = new Label { Text = "YENİ OYUN MERKEZİ  •  ÖZEL SUNUCU", Font = new Font("Segoe UI", 9, FontStyle.Bold), AutoSize = true, ForeColor = Accent, Location = new Point(32, 64) };
        header.Controls.Add(title); header.Controls.Add(subtitle); Controls.Add(header);

        var hero = new Panel { Location = new Point(34, 142), Size = new Size(896, 245), BackColor = Panel };
        hero.Paint += (_, e) => { using var p = new Pen(Color.FromArgb(42, 72, 91)); e.Graphics.DrawRectangle(p, 0, 0, hero.Width - 1, hero.Height - 1); };
        var welcome = new Label { Text = "DENİZLER SENİ BEKLİYOR", Font = new Font("Segoe UI", 22, FontStyle.Bold), AutoSize = true, ForeColor = Color.White, Location = new Point(30, 28) };
        var info = new Label { Text = "Yeni sunucu bağlantısı hazırlanıyor. Sunucu ve web adreslerini ayarlardan tanımlayabilirsin.", Font = new Font("Segoe UI", 10), ForeColor = Muted, AutoSize = false, Size = new Size(780, 42), Location = new Point(34, 80) };
        status.Text = "SUNUCU DURUMU  •  Yapılandırılmadı"; status.ForeColor = Color.FromArgb(245, 190, 90); status.Font = new Font("Segoe UI", 10, FontStyle.Bold); status.AutoSize = true; status.Location = new Point(34, 143);
        play.Text = "OYUNU BAŞLAT"; play.Location = new Point(34, 177); play.Size = new Size(210, 48); play.FlatStyle = FlatStyle.Flat; play.FlatAppearance.BorderSize = 0; play.BackColor = Accent; play.ForeColor = Color.FromArgb(4, 18, 25); play.Font = new Font("Segoe UI", 11, FontStyle.Bold); play.Click += (_, _) => StartGame();
        hero.Controls.Add(welcome); hero.Controls.Add(info); hero.Controls.Add(status); hero.Controls.Add(play); Controls.Add(hero);

        var links = new Panel { Location = new Point(34, 410), Size = new Size(896, 92), BackColor = Panel };
        AddLink(links, "WEB SİTESİ", 24, () => OpenUrl(settings.WebsiteUrl));
        AddLink(links, "HESAP", 238, () => OpenUrl(settings.AccountUrl));
        AddLink(links, "TOPLULUK", 452, () => OpenUrl(settings.CommunityUrl));
        AddLink(links, "HABERLER", 666, () => OpenUrl(settings.NewsUrl));
        Controls.Add(links);

        var settingsButton = new Button { Text = "AYARLAR", Location = new Point(34, 526), Size = new Size(130, 40), FlatStyle = FlatStyle.Flat, BackColor = Color.FromArgb(28, 47, 65), ForeColor = Color.White };
        settingsButton.FlatAppearance.BorderColor = Color.FromArgb(57, 86, 105); settingsButton.Click += (_, _) => OpenSettings(); Controls.Add(settingsButton);
        var note = new Label { Text = "Güncellemeler launcher içinde kontrol edilir | Ayrı pencere açılmaz", AutoSize = true, ForeColor = Muted, Location = new Point(184, 537), Font = new Font("Segoe UI", 9) }; Controls.Add(note);
    }

    private void AddLink(Control parent, string text, int x, Action action)
    {
        var b = new Button { Text = text, Location = new Point(x, 24), Size = new Size(180, 44), FlatStyle = FlatStyle.Flat, BackColor = Color.FromArgb(27, 48, 66), ForeColor = Color.White, Font = new Font("Segoe UI", 9, FontStyle.Bold) };
        b.FlatAppearance.BorderColor = Color.FromArgb(49, 78, 96); b.Click += (_, _) => action(); parent.Controls.Add(b);
    }

    private void LoadSettings()
    {
        try
        {
            if (File.Exists(settingsPath)) settings = JsonSerializer.Deserialize<LauncherSettings>(File.ReadAllText(settingsPath)) ?? new();
            else SaveSettings();
        }
        catch { MessageBox.Show("launcher.settings.json okunamadı. Varsayılan ayarlar kullanılacak.", "Launcher", MessageBoxButtons.OK, MessageBoxIcon.Warning); settings = new(); }
    }

    private void SaveSettings() => File.WriteAllText(settingsPath, JsonSerializer.Serialize(settings, new JsonSerializerOptions { WriteIndented = true }));

    private void UpdateLaunchState()
    {
        bool ready = settings.EnableGameLaunch && settings.LegacyEndpointsReplaced && updateCheckCompleted && !updateInProgress;
        play.Enabled = ready;
        play.Text = ready ? "OYUNU BAŞLAT" : updateInProgress ? "GÜNCELLENİYOR…" : "SUNUCU BAĞLANTISI BEKLENİYOR";
        if (updateInProgress) status.Text = "GÜNCELLEME • İndiriliyor ve hazırlanıyor…";
        else if (!updateCheckCompleted) status.Text = "GÜNCELLEME • Kontrol ediliyor…";
        else if (!settings.LegacyEndpointsReplaced) status.Text = "SUNUCU DURUMU  •  Eski istemci bağlantıları henüz değiştirilmedi";
        else if (!settings.EnableGameLaunch) status.Text = "SUNUCU DURUMU  •  Oyun başlatma ayarlardan etkinleştirilmeli";
        else status.Text = "SUNUCU DURUMU  •  Kontrol ediliyor…";
    }

    private sealed class UpdateManifest
    {
        public string Version { get; set; } = "";
        public string PackageUrl { get; set; } = "";
        public string Sha256 { get; set; } = "";
        public string Platform { get; set; } = "";
    }

    private async Task CheckForUpdatesAsync()
    {
        if (!settings.EnableAutoUpdate) { updateCheckCompleted = true; UpdateLaunchState(); return; }
        try
        {
            status.Text = "GÜNCELLEME • Yeni sürüm kontrol ediliyor…";
            using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(60) };
            using var response = await http.GetAsync(settings.UpdateManifestUrl);
            response.EnsureSuccessStatusCode();
            var manifest = JsonSerializer.Deserialize<UpdateManifest>(await response.Content.ReadAsStringAsync(),
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            if (manifest is null || manifest.Platform != "win-x64" ||
                !Uri.TryCreate(manifest.PackageUrl, UriKind.Absolute, out var packageUri) ||
                packageUri.Scheme != Uri.UriSchemeHttps || manifest.Sha256.Length != 64)
                throw new InvalidDataException("Güncelleme manifesti geçersiz.");
            var current = Application.ProductVersion;
            if (Version.TryParse(manifest.Version, out var remote) && Version.TryParse(current, out var local) && remote <= local)
            {
                status.Text = "GÜNCELLEME • Launcher güncel";
                updateCheckCompleted = true; UpdateLaunchState(); return;
            }
            await DownloadAndApplyUpdateAsync(http, manifest, packageUri);
        }
        catch (Exception ex)
        {
            updateCheckCompleted = true;
            status.Text = "GÜNCELLEME • Kontrol başarısız; oyun başlatılmadı";
            play.Enabled = false;
            MessageBox.Show("Güncelleme kontrolü tamamlanamadı. Güvenlik için oyun başlatılmadı.\n\n" + ex.Message,
                "Güncelleme kontrolü", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    private async Task DownloadAndApplyUpdateAsync(HttpClient http, UpdateManifest manifest, Uri packageUri)
    {
        updateInProgress = true; UpdateLaunchState();
        var tempRoot = Path.Combine(Path.GetTempPath(), "AnOldLongingUpdate-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(tempRoot);
        var zipPath = Path.Combine(tempRoot, "update.zip");
        var extractPath = Path.Combine(tempRoot, "files");
        Directory.CreateDirectory(extractPath);
        status.Text = "GÜNCELLEME • Paket indiriliyor…";
        var bytes = await http.GetByteArrayAsync(packageUri);
        await File.WriteAllBytesAsync(zipPath, bytes);
        var hash = Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant();
        if (!CryptographicOperations.FixedTimeEquals(System.Text.Encoding.ASCII.GetBytes(hash),
            System.Text.Encoding.ASCII.GetBytes(manifest.Sha256.ToLowerInvariant())))
            throw new InvalidDataException("Paket SHA-256 doğrulaması başarısız.");
        status.Text = "GÜNCELLEME • Dosyalar hazırlanıyor…";
        ZipFile.ExtractToDirectory(zipPath, extractPath, true);
        if (!File.Exists(Path.Combine(extractPath, "AnOldLongingLauncher.exe")))
            throw new InvalidDataException("Pakette launcher EXE bulunamadı.");
        var installDir = AppContext.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);
        var script = Path.Combine(tempRoot, "apply-update.cmd");
        var lines = new[]
        {
            "@echo off",
            "timeout /t 2 /nobreak >nul",
            "robocopy " + Quote(extractPath) + " " + Quote(installDir) + " /E /R:2 /W:1 /XF launcher.settings.json",
            "if errorlevel 8 exit /b 1",
            "start " + Quote(Path.Combine(installDir, "AnOldLongingLauncher.exe")),
            "rmdir /s /q " + Quote(tempRoot)
        };
        await File.WriteAllLinesAsync(script, lines, System.Text.Encoding.Default);
        Process.Start(new ProcessStartInfo("cmd.exe", "/c " + Quote(script)) { UseShellExecute = false, CreateNoWindow = true });
        Close();
    }

    private static string Quote(string value) => "\"" + value.Replace("\"", "\"\"") + "\"";

    private async Task RefreshServerStatus()
    {
        if (string.IsNullOrWhiteSpace(settings.ServerStatusUrl)) return;
        try
        {
            using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(3) };
            using var response = await client.GetAsync(settings.ServerStatusUrl);
            status.Text = response.IsSuccessStatusCode ? "SUNUCU DURUMU  •  Çevrimiçi" : $"SUNUCU DURUMU  •  HTTP {(int)response.StatusCode}";
            status.ForeColor = response.IsSuccessStatusCode ? Color.FromArgb(96, 220, 160) : Color.FromArgb(245, 150, 110);
        }
        catch { status.Text = "SUNUCU DURUMU  •  Erişilemiyor / henüz yapılandırılmadı"; status.ForeColor = Color.FromArgb(245, 190, 90); }
    }

    private void StartGame()
    {
        if (!settings.EnableGameLaunch || !settings.LegacyEndpointsReplaced || settings.EnableAutoUpdate)
        {
            MessageBox.Show("Güvenlik için oyun başlatma kapalı. Önce özel sunucu adresleri ve oyun istemcisinin bağlantıları doğrulanmalı. Eski güncelleme sistemi etkinleştirilmeyecek.", "Sunucu kurulumu tamamlanmadı", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }
        var exe = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, settings.GameExecutable));
        if (!File.Exists(exe)) { MessageBox.Show("Oyun dosyası bulunamadı:\n" + exe, "Başlatma hatası", MessageBoxButtons.OK, MessageBoxIcon.Error); return; }
        try { Process.Start(new ProcessStartInfo { FileName = exe, Arguments = settings.GameArguments, WorkingDirectory = Path.GetDirectoryName(exe)!, UseShellExecute = true }); }
        catch (Exception ex) { MessageBox.Show("Oyun başlatılamadı: " + ex.Message, "Başlatma hatası", MessageBoxButtons.OK, MessageBoxIcon.Error); }
    }

    private void OpenUrl(string url)
    {
        Uri? uri = null;
        if (!string.IsNullOrWhiteSpace(url))
        {
            if (!Uri.TryCreate(url, UriKind.Absolute, out uri) &&
                Uri.TryCreate(settings.WebsiteUrl, UriKind.Absolute, out var baseUri))
                Uri.TryCreate(baseUri, url.TrimStart('/'), out uri);
        }
        if (uri is null || (uri.Scheme != Uri.UriSchemeHttps && uri.Scheme != Uri.UriSchemeHttp))
        { MessageBox.Show("Önce Ayarlar bölümünden geçerli bir HTTPS web sitesi ve bağlantı adresi girin.", "Bağlantı", MessageBoxButtons.OK, MessageBoxIcon.Information); return; }
        Process.Start(new ProcessStartInfo(uri.ToString()) { UseShellExecute = true });
    }

    private void OpenSettings()
    {
        using var f = new SettingsForm(settings);
        if (f.ShowDialog(this) == DialogResult.OK) { settings = f.Result; SaveSettings(); UpdateLaunchState(); _ = RefreshServerStatus(); }
    }
}

internal sealed class SettingsForm : Form
{
    private readonly Dictionary<string, TextBox> fields = new();
    private readonly CheckBox enableLaunch = new() { Text = "Oyun başlatmaya izin ver (yalnızca özel sunucu bağlantıları doğrulandıktan sonra)" };
    private readonly CheckBox legacyReplaced = new() { Text = "Eski oyun istemcisi URL'leri özel sunucu adresleriyle değiştirildi ve test edildi" };
    public LauncherSettings Result { get; private set; }

    public SettingsForm(LauncherSettings source)
    {
        Result = JsonSerializer.Deserialize<LauncherSettings>(JsonSerializer.Serialize(source)) ?? new();
        Text = "Launcher Ayarları"; Size = new Size(720, 650); StartPosition = FormStartPosition.CenterParent; BackColor = Color.FromArgb(13, 24, 36); ForeColor = Color.White; FormBorderStyle = FormBorderStyle.FixedDialog; MaximizeBox = false;
        var labels = new (string Key, string Label)[] { ("WebsiteUrl", "Yeni web sitesi"), ("AccountUrl", "Üyelik / giriş"), ("CommunityUrl", "Topluluk"), ("NewsUrl", "Haberler"), ("ServerStatusUrl", "Sunucu durum API adresi"), ("UpdateManifestUrl", "Güncelleme manifest adresi"), ("GameExecutable", "Oyun EXE yolu (göreli)"), ("GameArguments", "Oyun başlatma parametreleri") };
        int y = 20;
        foreach (var item in labels)
        {
            Controls.Add(new Label { Text = item.Label, Location = new Point(22, y + 5), Size = new Size(205, 25), ForeColor = Color.Gainsboro });
            var box = new TextBox { Location = new Point(235, y), Size = new Size(445, 27), Text = GetValue(Result, item.Key), BackColor = Color.FromArgb(25, 42, 58), ForeColor = Color.White, BorderStyle = BorderStyle.FixedSingle };
            fields[item.Key] = box; Controls.Add(box); y += 48;
        }
        enableLaunch.Location = new Point(22, y + 5); enableLaunch.AutoSize = true; enableLaunch.Checked = Result.EnableGameLaunch; Controls.Add(enableLaunch); y += 36;
        legacyReplaced.Location = new Point(22, y + 5); legacyReplaced.AutoSize = true; legacyReplaced.Checked = Result.LegacyEndpointsReplaced; Controls.Add(legacyReplaced); y += 48;
        Controls.Add(new Label { Text = "Güncellemeler launcher içinde arka planda kontrol edilir; ayrı pencere açılmaz.", Location = new Point(22, y), Size = new Size(650, 28), ForeColor = Color.FromArgb(95, 205, 190) });
        var save = new Button { Text = "KAYDET", Location = new Point(535, 550), Size = new Size(145, 42), DialogResult = DialogResult.OK, BackColor = Color.FromArgb(25, 174, 190), ForeColor = Color.Black, FlatStyle = FlatStyle.Flat };
        save.Click += (_, _) => { foreach (var pair in fields) SetValue(Result, pair.Key, pair.Value.Text.Trim()); Result.EnableAutoUpdate = true; Result.EnableGameLaunch = enableLaunch.Checked; Result.LegacyEndpointsReplaced = legacyReplaced.Checked; };
        Controls.Add(save); AcceptButton = save;
    }

    private static string GetValue(LauncherSettings s, string key) => key switch { "WebsiteUrl" => s.WebsiteUrl, "AccountUrl" => s.AccountUrl, "CommunityUrl" => s.CommunityUrl, "NewsUrl" => s.NewsUrl, "ServerStatusUrl" => s.ServerStatusUrl, "UpdateManifestUrl" => s.UpdateManifestUrl, "GameExecutable" => s.GameExecutable, "GameArguments" => s.GameArguments, _ => "" };
    private static void SetValue(LauncherSettings s, string key, string value) { switch (key) { case "WebsiteUrl": s.WebsiteUrl = value; break; case "AccountUrl": s.AccountUrl = value; break; case "CommunityUrl": s.CommunityUrl = value; break; case "NewsUrl": s.NewsUrl = value; break; case "ServerStatusUrl": s.ServerStatusUrl = value; break; case "UpdateManifestUrl": s.UpdateManifestUrl = value; break; case "GameExecutable": s.GameExecutable = value; break; case "GameArguments": s.GameArguments = value; break; } }
}
