using System.Diagnostics;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace AnOldLonging.Launcher;

internal sealed class LauncherSettings
{
    public string GameTitle { get; set; } = "An Old Longing 2014";
    public string WebsiteUrl { get; set; } = "https://an-old-longing-2014.vercel.app/";
    public string AccountUrl { get; set; } = "https://an-old-longing-2014.vercel.app/account/";
    public string NewsUrl { get; set; } = "https://an-old-longing-2014.vercel.app/home/#haberler";
    public string ServerStatusUrl { get; set; } = "";
    public string GameUrl { get; set; } = "https://an-old-longing-2014.vercel.app/play/";
    public string DefaultLanguage { get; set; } = "tr";
    public int WindowWidth { get; set; } = 1180;
    public int WindowHeight { get; set; } = 760;
}

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new LauncherForm());
    }
}

internal sealed class LauncherForm : Form
{
    private static readonly (string Code, string Name)[] Languages =
    {
        ("tr","Türkçe"),("en","English"),("de","Deutsch"),("fr","Français"),("es","Español"),
        ("ru","Русский"),("pt","Português"),("it","Italiano"),("pl","Polski"),("nl","Nederlands"),
        ("ar","العربية"),("zh","简体中文"),("ja","日本語"),("ko","한국어"),("hi","हिन्दी"),
        ("el","Ελληνικά"),("ro","Română"),("cs","Čeština"),("sk","Slovenčina"),("hu","Magyar"),
        ("bg","Български"),("uk","Українська"),("sv","Svenska"),("da","Dansk"),("no","Norsk"),
        ("fi","Suomi"),("az","Azərbaycanca"),("fa","فارسی"),("id","Bahasa Indonesia"),
        ("vi","Tiếng Việt"),("th","ไทย"),("hr","Hrvatski"),("sr","Српски")
    };

    private readonly string settingsPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AnOldLonging2014", "launcher.settings.json");
    private LauncherSettings settings = new();
    private readonly Label status = new();
    private readonly Button play = new();
    private readonly ComboBox languagePicker = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 160 };
    private static readonly Color Bg = Color.FromArgb(10, 18, 29);
    private static readonly Color Panel = Color.FromArgb(18, 32, 48);
    private static readonly Color Accent = Color.FromArgb(25, 174, 190);
    private static readonly Color Muted = Color.FromArgb(155, 177, 194);

    public LauncherForm()
    {
        Text = "An Old Longing 2014 | Launcher";
        MinimumSize = new Size(900, 600);
        Size = new Size(1180, 760);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Bg;
        ForeColor = Color.White;
        Font = new Font("Segoe UI", 10F);
        LoadSettings();
        BuildUi();
        UpdateLaunchState();
        Shown += async (_, _) => await RefreshServerStatusAsync();
        FormClosing += (_, _) => SaveSettings();
    }

    private void BuildUi()
    {
        var header = new Panel { Dock = DockStyle.Top, Height = 112, BackColor = Color.FromArgb(7, 14, 23), Padding = new Padding(34, 20, 30, 12) };
        var title = new Label { Text = settings.GameTitle, Font = new Font("Segoe UI", 25, FontStyle.Bold), AutoSize = true, ForeColor = Color.White, Location = new Point(28, 18) };
        var subtitle = new Label { Text = "YENİ OYUN MERKEZİ  •  AN OLD LONGING 2014", Font = new Font("Segoe UI", 9, FontStyle.Bold), AutoSize = true, ForeColor = Accent, Location = new Point(32, 64) };
        header.Controls.Add(title); header.Controls.Add(subtitle); Controls.Add(header);

        var languageLabel = new Label { Text = "DİL", AutoSize = true, ForeColor = Muted, Location = new Point(690, 42) };
        languagePicker.Location = new Point(730, 35);
        languagePicker.Items.AddRange(Languages.Select(x => x.Name).ToArray());
        languagePicker.SelectedIndex = Math.Max(0, Array.FindIndex(Languages, x => x.Code == NormalizeLanguage(settings.DefaultLanguage)));
        languagePicker.SelectedIndexChanged += (_, _) =>
        {
            if (languagePicker.SelectedIndex < 0) return;
            settings.DefaultLanguage = Languages[languagePicker.SelectedIndex].Code;
            SaveSettings();
        };
        header.Controls.Add(languageLabel); header.Controls.Add(languagePicker);

        var hero = new Panel { Location = new Point(34, 142), Size = new Size(896, 245), BackColor = Panel, Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
        hero.Paint += (_, e) => { using var p = new Pen(Color.FromArgb(42, 72, 91)); e.Graphics.DrawRectangle(p, 0, 0, hero.Width - 1, hero.Height - 1); };
        var welcome = new Label { Text = "DENİZLER SENİ BEKLİYOR", Font = new Font("Segoe UI", 22, FontStyle.Bold), AutoSize = true, ForeColor = Color.White, Location = new Point(30, 28) };
        var info = new Label { Text = "Orijinal An Old Longing 2014 web oyunu kendi sitenden bu pencerede açılır. Oyun haritaları, görselleri ve mekanikleri değiştirilmez.", Font = new Font("Segoe UI", 10), ForeColor = Muted, AutoSize = false, Size = new Size(810, 48), Location = new Point(34, 80) };
        status.Text = "OYUN DURUMU  •  Hazır"; status.ForeColor = Color.FromArgb(96, 220, 160); status.Font = new Font("Segoe UI", 10, FontStyle.Bold); status.AutoSize = true; status.Location = new Point(34, 143);
        play.Text = "OYUNU BAŞLAT"; play.Location = new Point(34, 177); play.Size = new Size(230, 48); play.FlatStyle = FlatStyle.Flat; play.FlatAppearance.BorderSize = 0; play.BackColor = Accent; play.ForeColor = Color.FromArgb(4, 18, 25); play.Font = new Font("Segoe UI", 11, FontStyle.Bold); play.Click += async (_, _) => await StartGameAsync();
        hero.Controls.Add(welcome); hero.Controls.Add(info); hero.Controls.Add(status); hero.Controls.Add(play); Controls.Add(hero);

        var links = new Panel { Location = new Point(34, 410), Size = new Size(896, 92), BackColor = Panel, Anchor = AnchorStyles.Top | AnchorStyles.Left | AnchorStyles.Right };
        AddLink(links, "WEB SİTESİ", 24, () => OpenUrl(settings.WebsiteUrl));
        AddLink(links, "HESAP", 238, () => OpenUrl(settings.AccountUrl));
        AddLink(links, "HABERLER", 452, () => OpenUrl(settings.NewsUrl));
        Controls.Add(links);

        var settingsButton = new Button { Text = "AYARLAR", Location = new Point(34, 526), Size = new Size(130, 40), FlatStyle = FlatStyle.Flat, BackColor = Color.FromArgb(28, 47, 65), ForeColor = Color.White, Anchor = AnchorStyles.Top | AnchorStyles.Left };
        settingsButton.FlatAppearance.BorderColor = Color.FromArgb(57, 86, 105); settingsButton.Click += (_, _) => OpenSettings(); Controls.Add(settingsButton);
        var note = new Label { Text = "Başlatmadan önce yayınlanan oyun sayfası ve bağlantı kontrol edilir • Eski launcher kullanılmaz", AutoSize = true, ForeColor = Muted, Location = new Point(184, 537), Font = new Font("Segoe UI", 9), Anchor = AnchorStyles.Top | AnchorStyles.Left }; Controls.Add(note);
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
        }
        catch { settings = new(); }
        settings.DefaultLanguage = NormalizeLanguage(settings.DefaultLanguage);
    }

    private void SaveSettings()
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(settingsPath)!);
            File.WriteAllText(settingsPath, JsonSerializer.Serialize(settings, new JsonSerializerOptions { WriteIndented = true }));
        }
        catch { }
    }

    private void UpdateLaunchState()
    {
        bool ready = Uri.TryCreate(settings.GameUrl, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps;
        play.Enabled = ready;
        play.Text = ready ? "OYUNU BAŞLAT" : "OYUN ADRESİ BEKLENİYOR";
        status.Text = ready ? "OYUN DURUMU  •  Başlatmaya hazır" : "OYUN DURUMU  •  Geçerli HTTPS oyun adresi gerekli";
        status.ForeColor = ready ? Color.FromArgb(96, 220, 160) : Color.FromArgb(245, 190, 90);
    }

    private async Task StartGameAsync()
    {
        if (!Uri.TryCreate(settings.GameUrl, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps)
        {
            MessageBox.Show("Ayarlar bölümünde geçerli bir HTTPS oyun adresi tanımlanmalı.", "Oyun adresi", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        play.Enabled = false;
        play.Text = "KONTROL EDİLİYOR…";
        status.Text = "YAYIN KONTROLÜ  •  Oyun sayfası ve bağlantı denetleniyor";
        status.ForeColor = Color.FromArgb(245, 190, 90);

        try
        {
            using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(15) };
            using var request = new HttpRequestMessage(HttpMethod.Get, uri);
            request.Headers.TryAddWithoutValidation("Cache-Control", "no-cache, no-store");
            request.Headers.TryAddWithoutValidation("Pragma", "no-cache");
            using var response = await client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead);
            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException($"Oyun sayfası HTTP {(int)response.StatusCode} yanıtı verdi.");

            var mediaType = response.Content.Headers.ContentType?.MediaType;
            if (mediaType is not null && !mediaType.Contains("html", StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException("Oyun adresi bir HTML oyun sayfası döndürmedi.");

            status.Text = "KONTROL TAMAM  •  Güncel yayın erişilebilir";
            status.ForeColor = Color.FromArgb(96, 220, 160);
            using var game = new GameWindow(settings, Languages);
            game.ShowDialog(this);
            settings.DefaultLanguage = game.SelectedLanguage;
            SaveSettings();
            var selected = Array.FindIndex(Languages, x => x.Code == settings.DefaultLanguage);
            if (languagePicker.SelectedIndex != selected) languagePicker.SelectedIndex = selected;
        }
        catch (Exception ex)
        {
            status.Text = "BAĞLANTI HATASI  •  Oyun açılamadı";
            status.ForeColor = Color.FromArgb(245, 150, 110);
            MessageBox.Show(this,
                "Yayınlanan oyun sayfasına ulaşılamadı. İnternet bağlantısını ve GameUrl ayarını kontrol et.\n\n" + ex.Message,
                "Başlatma kontrolü", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
        finally
        {
            play.Enabled = true;
            play.Text = "OYUNU BAŞLAT";
        }
    }

    private async Task RefreshServerStatusAsync()
    {
        if (string.IsNullOrWhiteSpace(settings.ServerStatusUrl)) return;
        if (!Uri.TryCreate(settings.ServerStatusUrl, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttps && uri.Scheme != Uri.UriSchemeHttp)) return;
        try
        {
            using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(4) };
            using var response = await client.GetAsync(uri);
            if (!response.IsSuccessStatusCode)
            {
                status.Text = $"SUNUCU DURUMU  •  HTTP {(int)response.StatusCode}";
                status.ForeColor = Color.FromArgb(245, 150, 110);
                return;
            }

            var payload = await response.Content.ReadAsStringAsync();
            using var document = JsonDocument.Parse(payload);
            var root = document.RootElement;
            bool online = !root.TryGetProperty("online", out var onlineValue) || onlineValue.ValueKind != JsonValueKind.False;
            bool protocolReady = root.TryGetProperty("gameProtocolReady", out var protocolValue) && protocolValue.ValueKind == JsonValueKind.True;
            bool maintenance = root.TryGetProperty("maintenance", out var maintenanceValue) && maintenanceValue.ValueKind == JsonValueKind.True;

            if (!online)
            {
                status.Text = "SUNUCU DURUMU  •  Çevrimdışı";
                status.ForeColor = Color.FromArgb(245, 150, 110);
            }
            else if (maintenance)
            {
                status.Text = "SUNUCU DURUMU  •  Bakımda";
                status.ForeColor = Color.FromArgb(245, 190, 90);
            }
            else if (root.TryGetProperty("gameProtocolReady", out _) && !protocolReady)
            {
                status.Text = "SUNUCU ÇEVRİMİÇİ  •  Oyun protokolü hazır değil";
                status.ForeColor = Color.FromArgb(245, 190, 90);
            }
            else
            {
                status.Text = "SUNUCU DURUMU  •  Çevrimiçi";
                status.ForeColor = Color.FromArgb(96, 220, 160);
            }
        }
        catch
        {
            status.Text = "SUNUCU DURUMU  •  Durum bilgisi alınamadı";
            status.ForeColor = Color.FromArgb(245, 190, 90);
        }
    }

    private void OpenUrl(string url)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttps && uri.Scheme != Uri.UriSchemeHttp))
        {
            MessageBox.Show("Önce Ayarlar bölümünden geçerli bir web sitesi adresi girin.", "Bağlantı", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }
        Process.Start(new ProcessStartInfo(uri.ToString()) { UseShellExecute = true });
    }

    private void OpenSettings()
    {
        using var form = new SettingsForm(settings, Languages);
        if (form.ShowDialog(this) == DialogResult.OK)
        {
            settings = form.Result;
            SaveSettings();
            UpdateLaunchState();
            _ = RefreshServerStatusAsync();
        }
    }

    private static string NormalizeLanguage(string? code) =>
        Languages.Any(x => x.Code == (code ?? "").ToLowerInvariant()) ? code!.ToLowerInvariant() : "tr";
}

internal sealed class GameWindow : Form
{
    private readonly LauncherSettings settings;
    private readonly (string Code, string Name)[] languages;
    private readonly WebView2 browser = new() { Dock = DockStyle.Fill };
    private readonly ComboBox languagePicker = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 155 };
    private readonly Label status = new() { AutoSize = true, ForeColor = Color.FromArgb(175, 198, 214) };
    private readonly string profilePath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AnOldLonging2014", "WebView2");
    private Uri? gameUri;
    public string SelectedLanguage { get; private set; }

    public GameWindow(LauncherSettings settings, (string Code, string Name)[] languages)
    {
        this.settings = settings;
        this.languages = languages;
        SelectedLanguage = settings.DefaultLanguage;
        Text = settings.GameTitle + " — Oyun";
        MinimumSize = new Size(960, 640);
        Size = new Size(Math.Clamp(settings.WindowWidth, 960, 2400), Math.Clamp(settings.WindowHeight, 640, 1600));
        StartPosition = FormStartPosition.CenterParent;
        BackColor = Color.FromArgb(7, 19, 31);
        Controls.Add(browser);
        BuildChrome();
        Shown += async (_, _) => await InitializeBrowserAsync();
        FormClosing += (_, _) => { settings.WindowWidth = Width; settings.WindowHeight = Height; };
    }

    private void BuildChrome()
    {
        var top = new Panel { Dock = DockStyle.Top, Height = 46, BackColor = Color.FromArgb(9, 25, 39), Padding = new Padding(12, 6, 12, 6) };
        var title = new Label { Text = settings.GameTitle, Dock = DockStyle.Left, Width = 300, TextAlign = ContentAlignment.MiddleLeft, ForeColor = Color.White, Font = new Font("Segoe UI", 10, FontStyle.Bold) };
        status.Dock = DockStyle.Fill;
        status.Text = "Oyun sayfası hazırlanıyor…";
        status.TextAlign = ContentAlignment.MiddleLeft;
        languagePicker.Items.AddRange(languages.Select(x => x.Name).ToArray());
        languagePicker.SelectedIndex = Math.Max(0, Array.FindIndex(languages, x => x.Code == SelectedLanguage));
        languagePicker.Dock = DockStyle.Right;
        languagePicker.SelectedIndexChanged += (_, _) =>
        {
            if (languagePicker.SelectedIndex < 0) return;
            SelectedLanguage = languages[languagePicker.SelectedIndex].Code;
            NavigateToGame();
        };
        top.Controls.Add(status);
        top.Controls.Add(languagePicker);
        top.Controls.Add(title);
        Controls.Add(top);
    }

    private async Task InitializeBrowserAsync()
    {
        try
        {
            if (!Uri.TryCreate(settings.GameUrl, UriKind.Absolute, out gameUri) || gameUri.Scheme != Uri.UriSchemeHttps)
                throw new InvalidOperationException("GameUrl geçerli bir HTTPS adresi değil.");
            Directory.CreateDirectory(profilePath);
            var environment = await CoreWebView2Environment.CreateAsync(null, profilePath);
            await browser.EnsureCoreWebView2Async(environment);
            browser.CoreWebView2.Settings.AreDevToolsEnabled = false;
            browser.CoreWebView2.Settings.IsStatusBarEnabled = false;
            browser.CoreWebView2.Settings.AreDefaultContextMenusEnabled = true;
            browser.CoreWebView2.Settings.IsZoomControlEnabled = true;
            browser.CoreWebView2.NavigationStarting += (_, e) =>
            {
                if (!Uri.TryCreate(e.Uri, UriKind.Absolute, out var target)) { e.Cancel = true; return; }
                if (IsAllowedGameNavigation(target)) { status.Text = "Oyun sayfası yükleniyor…"; return; }
                e.Cancel = true;
                if (target.Scheme == Uri.UriSchemeHttps || target.Scheme == Uri.UriSchemeHttp)
                {
                    status.Text = "Oyun dışı sayfa engellendi; bağlantı varsayılan tarayıcıda açılıyor.";
                    Process.Start(new ProcessStartInfo(target.ToString()) { UseShellExecute = true });
                }
            };
            browser.CoreWebView2.NewWindowRequested += (_, e) =>
            {
                e.Handled = true;
                if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var target) &&
                    (target.Scheme == Uri.UriSchemeHttps || target.Scheme == Uri.UriSchemeHttp))
                    Process.Start(new ProcessStartInfo(target.ToString()) { UseShellExecute = true });
            };
            browser.CoreWebView2.NavigationCompleted += (_, e) =>
            {
                status.Text = e.IsSuccess ? "Oyun bağlantı sayfası açıldı" : "Oyun sayfası açılamadı";
                if (!e.IsSuccess)
                    MessageBox.Show(this, "Oyun sayfası açılamadı. İnternet bağlantısını ve GameUrl ayarını kontrol edin.",
                        "Bağlantı hatası", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            };
            await browser.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(
                "(()=>{try{const allowed=" + JsonSerializer.Serialize(languages.Select(x => x.Code).ToArray()) + ";" +
                "const requested=new URL(location.href).searchParams.get('lang');" +
                "const initial=allowed.includes(requested)?requested:" + JsonSerializer.Serialize(SelectedLanguage) + ";" +
                "localStorage.setItem('aol.language',initial);" +
                "window.addEventListener('aol:languagechange',e=>{const code=e.detail&&e.detail.language;" +
                "if(allowed.includes(code)){localStorage.setItem('aol.language',code);" +
                "try{chrome.webview.postMessage({type:'language',code})}catch(_){}}});}catch(_){}})();");
            browser.CoreWebView2.WebMessageReceived += (_, e) =>
            {
                try
                {
                    using var msg = JsonDocument.Parse(e.WebMessageAsJson);
                    if (msg.RootElement.TryGetProperty("type", out var type) && type.GetString() == "language" &&
                        msg.RootElement.TryGetProperty("code", out var code))
                    {
                        var value = code.GetString();
                        if (languages.Any(x => x.Code == value)) SelectedLanguage = value!;
                    }
                }
                catch { }
            };
            NavigateToGame();
        }
        catch (Exception ex)
        {
            status.Text = "WebView2 başlatılamadı";
            MessageBox.Show(this,
                "Microsoft Edge WebView2 Runtime gerekli. Runtime kurulduktan sonra tekrar deneyin.\n\n" + ex.Message,
                "Launcher hatası", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private bool IsAllowedGameNavigation(Uri target)
    {
        if (gameUri is null || target.Scheme != Uri.UriSchemeHttps ||
            !target.Host.Equals(gameUri.Host, StringComparison.OrdinalIgnoreCase) ||
            target.Port != gameUri.Port)
            return false;

        var gamePath = gameUri.AbsolutePath.EndsWith("/", StringComparison.Ordinal)
            ? gameUri.AbsolutePath
            : gameUri.AbsolutePath + "/";
        return target.AbsolutePath.Equals(gameUri.AbsolutePath, StringComparison.OrdinalIgnoreCase) ||
            target.AbsolutePath.StartsWith(gamePath, StringComparison.OrdinalIgnoreCase);
    }

    private void NavigateToGame()
    {
        if (browser.CoreWebView2 is null || gameUri is null) return;
        var builder = new UriBuilder(gameUri);
        var query = System.Web.HttpUtility.ParseQueryString(builder.Query);
        query["lang"] = SelectedLanguage;
        builder.Query = query.ToString() ?? "";
        browser.CoreWebView2.Navigate(builder.Uri.ToString());
    }
}

internal sealed class SettingsForm : Form
{
    private readonly Dictionary<string, TextBox> fields = new();
    private readonly LauncherSettings result;
    public LauncherSettings Result => result;

    public SettingsForm(LauncherSettings source, (string Code, string Name)[] languages)
    {
        result = JsonSerializer.Deserialize<LauncherSettings>(JsonSerializer.Serialize(source)) ?? new();
        Text = "Launcher Ayarları";
        Size = new Size(760, 500);
        StartPosition = FormStartPosition.CenterParent;
        BackColor = Color.FromArgb(13, 24, 36);
        ForeColor = Color.White;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        var labels = new (string Key, string Label)[] {
            ("WebsiteUrl","Yeni web sitesi"),("AccountUrl","Üyelik / giriş"),
            ("NewsUrl","Haberler"),("ServerStatusUrl","Sunucu durum API adresi"),
            ("GameUrl","Mevcut web oyunu (/play/) adresi")
        };
        int y = 24;
        foreach (var item in labels)
        {
            Controls.Add(new Label { Text = item.Label, Location = new Point(22, y + 5), Size = new Size(205, 25), ForeColor = Color.Gainsboro });
            var box = new TextBox { Location = new Point(235, y), Size = new Size(490, 27), Text = GetValue(result, item.Key), BackColor = Color.FromArgb(25, 42, 58), ForeColor = Color.White, BorderStyle = BorderStyle.FixedSingle };
            fields[item.Key] = box;
            Controls.Add(box);
            y += 52;
        }
        var save = new Button { Text = "KAYDET", Location = new Point(580, 385), Size = new Size(145, 42), DialogResult = DialogResult.OK, BackColor = Color.FromArgb(25, 174, 190), ForeColor = Color.Black, FlatStyle = FlatStyle.Flat };
        save.Click += (_, _) =>
        {
            foreach (var pair in fields) SetValue(result, pair.Key, pair.Value.Text.Trim());
            if (!IsHttps(result.GameUrl))
            {
                MessageBox.Show(this, "Oyun adresi HTTPS olmalı.", "Geçersiz adres", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                DialogResult = DialogResult.None;
            }
        };
        Controls.Add(save);
        AcceptButton = save;
    }

    private static bool IsHttps(string value) => Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps;
    private static string GetValue(LauncherSettings s, string key) => key switch {
        "WebsiteUrl" => s.WebsiteUrl, "AccountUrl" => s.AccountUrl, "NewsUrl" => s.NewsUrl,
        "ServerStatusUrl" => s.ServerStatusUrl, "GameUrl" => s.GameUrl, _ => ""
    };
    private static void SetValue(LauncherSettings s, string key, string value) {
        switch (key) {
            case "WebsiteUrl": s.WebsiteUrl = value; break;
            case "AccountUrl": s.AccountUrl = value; break;
            case "NewsUrl": s.NewsUrl = value; break;
            case "ServerStatusUrl": s.ServerStatusUrl = value; break;
            case "GameUrl": s.GameUrl = value; break;
        }
    }
}
