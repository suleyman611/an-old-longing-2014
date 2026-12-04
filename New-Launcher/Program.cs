using System.Diagnostics;
using System.Drawing.Drawing2D;
using System.Net;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Web.WebView2.WinForms;

namespace AnOldLonging.Launcher;

internal sealed class LauncherSettings
{
    public string GameTitle { get; set; } = "An Old Longing 2014";
    public string WebsiteUrl { get; set; } = "https://an-old-longing-2014.vercel.app/";
    public string AccountUrl { get; set; } = "https://an-old-longing-2014.vercel.app/account/";
    public string CommunityUrl { get; set; } = "";
    public string NewsUrl { get; set; } = "";
    public string ServerStatusUrl { get; set; } = "";
    public string GameSocketUrl { get; set; } = "";
    public string UpdateManifestUrl { get; set; } = "https://an-old-longing-2014.vercel.app/launcher/manifest.json";
    public bool EnableAutoUpdate { get; set; } = false;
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
        Shown += async (_, _) => { await RefreshServerStatus(); if (settings.EnableAutoUpdate) await UpdateService.CheckAndApplyAsync(settings.UpdateManifestUrl, settings.WebsiteUrl); };
    }

    private void BuildUi()
    {
        var header = new Panel { Dock = DockStyle.Top, Height = 124, BackColor = Color.FromArgb(7, 14, 23), Padding = new Padding(28, 18, 30, 12) };
        header.Paint += (_, e) => { using var p = new Pen(Color.FromArgb(34, 67, 83)); e.Graphics.DrawLine(p, 0, header.Height - 1, header.Width, header.Height - 1); };
        var emblem = new Panel { Location = new Point(28, 22), Size = new Size(68, 68), BackColor = Color.Transparent };
        emblem.Paint += (_, e) => DrawBrandMark(e.Graphics, emblem.ClientRectangle);
        var title = new Label { Text = "AN OLD LONGING", Font = new Font("Segoe UI", 23, FontStyle.Bold), AutoSize = true, ForeColor = Color.White, Location = new Point(112, 22) };
        var year = new Label { Text = "2014", Font = new Font("Segoe UI", 11, FontStyle.Bold), AutoSize = true, ForeColor = Color.FromArgb(224, 184, 105), Location = new Point(342, 33) };
        var subtitle = new Label { Text = "DENİZLERİN HİKÂYESİ  •  RESMÎ OYUN BAŞLATICISI", Font = new Font("Segoe UI", 9, FontStyle.Bold), AutoSize = true, ForeColor = Accent, Location = new Point(115, 67) };
        header.Controls.Add(emblem); header.Controls.Add(title); header.Controls.Add(year); header.Controls.Add(subtitle); Controls.Add(header);

        var hero = new Panel { Location = new Point(34, 150), Size = new Size(896, 245), BackColor = Panel };
        hero.Paint += (_, e) =>
        {
            e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
            using var bg = new LinearGradientBrush(hero.ClientRectangle, Color.FromArgb(21, 47, 64), Color.FromArgb(12, 25, 40), 0f);
            e.Graphics.FillRectangle(bg, hero.ClientRectangle);
            using var border = new Pen(Color.FromArgb(55, 105, 119));
            e.Graphics.DrawRectangle(border, 0, 0, hero.Width - 1, hero.Height - 1);
            using var accentPen = new Pen(Color.FromArgb(224, 184, 105), 3);
            e.Graphics.DrawLine(accentPen, 1, 1, 150, 1);
            using var glow = new Pen(Color.FromArgb(28, 67, 83), 1);
            for (int i = 0; i < 5; i++) e.Graphics.DrawArc(glow, hero.Width - 250 + i * 20, 18 + i * 18, 220, 150, 190, 155);
        };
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
        var note = new Label { Text = "Yeni Launcher  |  Mevcut oyun dosyaları korunur", AutoSize = true, ForeColor = Muted, Location = new Point(184, 537), Font = new Font("Segoe UI", 9) }; Controls.Add(note);
    }

    private static void DrawBrandMark(Graphics graphics, Rectangle bounds)
    {
        graphics.SmoothingMode = SmoothingMode.AntiAlias;
        graphics.Clear(Color.Transparent);
        float cx = bounds.Width / 2f, cy = bounds.Height / 2f;
        using var gold = new Pen(Color.FromArgb(224, 184, 105), 2.2f);
        using var teal = new Pen(Color.FromArgb(40, 190, 194), 2f);
        using var dark = new SolidBrush(Color.FromArgb(10, 29, 43));
        graphics.FillEllipse(dark, 3, 3, bounds.Width - 6, bounds.Height - 6);
        graphics.DrawEllipse(gold, 4, 4, bounds.Width - 8, bounds.Height - 8);
        graphics.DrawEllipse(teal, 9, 9, bounds.Width - 18, bounds.Height - 18);
        graphics.DrawLine(gold, cx, 12, cx, bounds.Height - 12);
        graphics.DrawLine(gold, 12, cy, bounds.Width - 12, cy);
        PointF[] sail = { new(cx - 2, 17), new(cx - 2, 47), new(cx - 20, 44) };
        PointF[] secondSail = { new(cx + 3, 23), new(cx + 3, 47), new(cx + 18, 43) };
        using var sailBrush = new SolidBrush(Color.FromArgb(40, 190, 194));
        graphics.FillPolygon(sailBrush, sail);
        graphics.FillPolygon(Brushes.WhiteSmoke, secondSail);
        using var hull = new Pen(Color.FromArgb(224, 184, 105), 3f);
        graphics.DrawArc(hull, cx - 20, 39, 40, 15, 5, 170);
        graphics.DrawLine(teal, cx, 13, cx - 5, 7);
        graphics.DrawLine(teal, cx, 13, cx + 5, 7);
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
        bool siteReady = Uri.TryCreate(settings.WebsiteUrl, UriKind.Absolute, out var site) && site.Scheme == "https";
        play.Enabled = siteReady;
        play.Text = siteReady ? "OYUNU BAŞLAT" : "WEB SİTESİ AYARLANMALI";
        status.Text = siteReady ? "PORTAL DURUMU  •  " + site!.Host : "PORTAL DURUMU  •  Geçerli HTTPS adresi bekleniyor";
    }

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
        if (!Uri.TryCreate(settings.GameSocketUrl, UriKind.Absolute, out var socket) || socket.Scheme != "wss")
        {
            MessageBox.Show("Oyun sunucusu WSS adresi henüz tanımlanmamış. Ayarlar bölümüne gerçek wss:// adresini girin.", "Oyun sunucusu yapılandırılmadı", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }
        if (!Uri.TryCreate(settings.WebsiteUrl, UriKind.Absolute, out var site) || site.Scheme != "https")
        {
            MessageBox.Show("Önce kendi sitenizin HTTPS adresini ayarlayın.", "Site adresi eksik", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }
        new GameWindow(new Uri(site, "play/"), settings.GameSocketUrl).Show(this);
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

internal sealed class GameWindow : Form
{
    private readonly WebView2 browser = new() { Dock = DockStyle.Fill };
    private readonly Uri gameUri;
    private readonly string gameSocketUrl;

    public GameWindow(Uri uri, string socketUrl)
    {
        gameUri = uri;
        gameSocketUrl = socketUrl;
        Text = "An Old Longing 2014";
        WindowState = FormWindowState.Maximized;
        BackColor = Color.FromArgb(10, 18, 29);
        Controls.Add(browser);
        Shown += async (_, _) =>
        {
            try
            {
                await browser.EnsureCoreWebView2Async();
                if (!string.IsNullOrWhiteSpace(gameSocketUrl))
                {
                    if (!Uri.TryCreate(gameSocketUrl, UriKind.Absolute, out var ws) || ws.Scheme != "wss")
                        throw new InvalidOperationException("GameSocketUrl wss:// adresi olmalıdır.");
                    var json = JsonSerializer.Serialize(gameSocketUrl);
                    var script = "(() => { let current; Object.defineProperty(window, 'GAME_CONFIG', { configurable: true, get: () => current, set: value => { if (value && typeof value === 'object') value.gameSocketUrl = " + json + "; current = value; } }); })();";
                    await browser.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(script);
                }
                browser.CoreWebView2.Settings.AreDefaultContextMenusEnabled = true;
                browser.CoreWebView2.Settings.IsStatusBarEnabled = false;
                browser.Source = gameUri;
            }
            catch (Exception ex)
            {
                MessageBox.Show("Oyun ekranı açılamadı. Microsoft Edge WebView2 Runtime kurulu olmalı.\\n" + ex.Message,
                    "Oyun başlatılamadı", MessageBoxButtons.OK, MessageBoxIcon.Error);
                Close();
            }
        };
    }
}

internal sealed class SettingsForm : Form
{
    private readonly Dictionary<string, TextBox> fields = new();
    public LauncherSettings Result { get; private set; }

    public SettingsForm(LauncherSettings source)
    {
        Result = JsonSerializer.Deserialize<LauncherSettings>(JsonSerializer.Serialize(source)) ?? new();
        Text = "Launcher Ayarları"; Size = new Size(720, 650); StartPosition = FormStartPosition.CenterParent; BackColor = Color.FromArgb(13, 24, 36); ForeColor = Color.White; FormBorderStyle = FormBorderStyle.FixedDialog; MaximizeBox = false;
        var labels = new (string Key, string Label)[] { ("WebsiteUrl", "Yeni web sitesi"), ("AccountUrl", "Üyelik / giriş"), ("CommunityUrl", "Topluluk"), ("NewsUrl", "Haberler"), ("ServerStatusUrl", "Sunucu durum API adresi"), ("GameSocketUrl", "Oyun sunucusu WSS adresi"), ("UpdateManifestUrl", "Güncelleme manifest adresi") };
        int y = 20;
        foreach (var item in labels)
        {
            Controls.Add(new Label { Text = item.Label, Location = new Point(22, y + 5), Size = new Size(205, 25), ForeColor = Color.Gainsboro });
            var box = new TextBox { Location = new Point(235, y), Size = new Size(445, 27), Text = GetValue(Result, item.Key), BackColor = Color.FromArgb(25, 42, 58), ForeColor = Color.White, BorderStyle = BorderStyle.FixedSingle };
            fields[item.Key] = box; Controls.Add(box); y += 48;
        }
        Controls.Add(new Label { Text = "Gerçek oyun sunucusunun WSS adresini girin. HTTP web sitesi adresi burada kullanılamaz.", Location = new Point(22, y + 2), Size = new Size(650, 42), ForeColor = Color.FromArgb(95, 205, 190) });
        var autoUpdate = new CheckBox { Text = "Kendi sunucumdaki manifest üzerinden otomatik güncellemeleri denetle", Location = new Point(22, y + 52), Size = new Size(650, 28), Checked = source.EnableAutoUpdate, ForeColor = Color.Gainsboro, BackColor = Color.FromArgb(13, 24, 36) };
        Controls.Add(autoUpdate);
        var save = new Button { Text = "KAYDET", Location = new Point(535, 550), Size = new Size(145, 42), DialogResult = DialogResult.OK, BackColor = Color.FromArgb(25, 174, 190), ForeColor = Color.Black, FlatStyle = FlatStyle.Flat };
        save.Click += (_, _) => { foreach (var pair in fields) SetValue(Result, pair.Key, pair.Value.Text.Trim()); Result.EnableAutoUpdate = autoUpdate.Checked; };
        Controls.Add(save); AcceptButton = save;
    }

    private static string GetValue(LauncherSettings s, string key) => key switch { "WebsiteUrl" => s.WebsiteUrl, "AccountUrl" => s.AccountUrl, "CommunityUrl" => s.CommunityUrl, "NewsUrl" => s.NewsUrl, "ServerStatusUrl" => s.ServerStatusUrl, "GameSocketUrl" => s.GameSocketUrl, "UpdateManifestUrl" => s.UpdateManifestUrl, _ => "" };
    private static void SetValue(LauncherSettings s, string key, string value) { switch (key) { case "WebsiteUrl": s.WebsiteUrl = value; break; case "AccountUrl": s.AccountUrl = value; break; case "CommunityUrl": s.CommunityUrl = value; break; case "NewsUrl": s.NewsUrl = value; break; case "ServerStatusUrl": s.ServerStatusUrl = value; break; case "GameSocketUrl": s.GameSocketUrl = value; break; case "UpdateManifestUrl": s.UpdateManifestUrl = value; break; } }
}
