using System.Diagnostics;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace AnOldLonging.Launcher;

internal sealed class LauncherSettings
{
    public string GameTitle { get; set; } = "An Old Longing 2014";
    public string GameUrl { get; set; } = "https://an-old-longing-2014.vercel.app/play/";
    public string DefaultLanguage { get; set; } = "tr";
    public int WindowWidth { get; set; } = 1440;
    public int WindowHeight { get; set; } = 900;
}

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new LauncherWindow());
    }
}

internal sealed class LauncherWindow : Form
{
    private static readonly (string Code, string Name)[] Languages =
    {
        ("tr","Türkçe"),("en","English"),("de","Deutsch"),("fr","Français"),("es","Español"),
        ("pt","Português"),("ru","Русский"),("nl","Nederlands"),("pl","Polski"),("it","Italiano"),
        ("el","Ελληνικά"),("uk","Українська"),("cs","Čeština"),("sv","Svenska"),("ja","日本語")
    };

    private readonly string settingsPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AnOldLonging2014", "launcher.settings.json");
    private readonly string profilePath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AnOldLonging2014", "WebView2");
    private readonly LauncherSettings settings;
    private readonly WebView2 browser = new() { Dock = DockStyle.Fill };
    private readonly ComboBox languagePicker = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 150 };
    private readonly Label connectionStatus = new() { AutoSize = true, ForeColor = Color.FromArgb(178, 202, 218) };
    private string language = "tr";
    private Uri? gameUri;
    private bool internalNavigation;

    public LauncherWindow()
    {
        settings = LoadSettings();
        language = NormalizeLanguage(settings.DefaultLanguage);
        Text = settings.GameTitle + " — Launcher";
        MinimumSize = new Size(960, 640);
        Size = new Size(Math.Clamp(settings.WindowWidth, 960, 2400), Math.Clamp(settings.WindowHeight, 640, 1600));
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(7, 19, 31);
        BuildWindow();
        Shown += async (_, _) => await InitializeGameAsync();
        FormClosing += (_, _) =>
        {
            settings.DefaultLanguage = language;
            settings.WindowWidth = Width;
            settings.WindowHeight = Height;
            SaveSettings();
        };
    }

    private LauncherSettings LoadSettings()
    {
        try
        {
            if (File.Exists(settingsPath))
                return JsonSerializer.Deserialize<LauncherSettings>(File.ReadAllText(settingsPath)) ?? new();
        }
        catch { }
        return new LauncherSettings();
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

    private void BuildWindow()
    {
        var top = new Panel { Dock = DockStyle.Top, Height = 52, BackColor = Color.FromArgb(9, 27, 42), Padding = new Padding(14, 8, 14, 8) };
        var title = new Label
        {
            Text = settings.GameTitle, Dock = DockStyle.Left, Width = 340,
            TextAlign = ContentAlignment.MiddleLeft, ForeColor = Color.White,
            Font = new Font("Segoe UI", 11, FontStyle.Bold)
        };
        languagePicker.Items.AddRange(Languages.Select(x => x.Name).ToArray());
        languagePicker.SelectedIndex = Array.FindIndex(Languages, x => x.Code == language);
        languagePicker.Dock = DockStyle.Right;
        languagePicker.SelectedIndexChanged += (_, _) =>
        {
            if (languagePicker.SelectedIndex < 0) return;
            language = Languages[languagePicker.SelectedIndex].Code;
            settings.DefaultLanguage = language;
            SaveSettings();
            NavigateToGame();
        };
        connectionStatus.Dock = DockStyle.Fill;
        connectionStatus.Text = "Oyun sunucusuna bağlanılıyor…";
        connectionStatus.TextAlign = ContentAlignment.MiddleLeft;
        top.Controls.Add(connectionStatus);
        top.Controls.Add(languagePicker);
        top.Controls.Add(title);
        Controls.Add(browser);
        Controls.Add(top);
    }

    private async Task InitializeGameAsync()
    {
        try
        {
            if (!Uri.TryCreate(settings.GameUrl, UriKind.Absolute, out gameUri) ||
                (gameUri.Scheme != Uri.UriSchemeHttps && gameUri.Scheme != Uri.UriSchemeHttp))
                throw new InvalidOperationException("launcher.settings.json içindeki GameUrl geçerli bir HTTPS adresi değil.");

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
                if (IsGameOrigin(target))
                {
                    connectionStatus.Text = "Oyun sayfası yükleniyor…";
                    return;
                }
                e.Cancel = true;
                if ((target.Scheme == Uri.UriSchemeHttps || target.Scheme == Uri.UriSchemeHttp) &&
                    target.Scheme == Uri.UriSchemeHttps)
                    Process.Start(new ProcessStartInfo(target.ToString()) { UseShellExecute = true });
            };

            browser.CoreWebView2.NavigationCompleted += (_, e) =>
            {
                connectionStatus.Text = e.IsSuccess ? "Oyun bağlantısı hazır" : "Oyun sayfası yüklenemedi";
                if (!e.IsSuccess)
                    MessageBox.Show(this,
                        "Oyun sayfası açılamadı. İnternet bağlantısını ve GameUrl ayarını kontrol et.",
                        "Bağlantı hatası", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            };

            browser.CoreWebView2.NewWindowRequested += (_, e) =>
            {
                e.Handled = true;
                if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var target) &&
                    target.Scheme == Uri.UriSchemeHttps && !IsGameOrigin(target))
                    Process.Start(new ProcessStartInfo(target.ToString()) { UseShellExecute = true });
            };

            await browser.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(
                "(()=>{try{localStorage.setItem('aol.language'," + JsonSerializer.Serialize(language) + ");" +
                "window.addEventListener('aol:languagechange',e=>{if(e.detail&&e.detail.language){" +
                "localStorage.setItem('aol.language',e.detail.language);try{chrome.webview.postMessage({type:'language',code:e.detail.language})}catch(_){}}});" +
                "}catch(_){}})();");

            browser.CoreWebView2.WebMessageReceived += (_, e) =>
            {
                try
                {
                    using var message = JsonDocument.Parse(e.WebMessageAsJson);
                    if (message.RootElement.TryGetProperty("type", out var type) && type.GetString() == "language" &&
                        message.RootElement.TryGetProperty("code", out var codeValue))
                    {
                        var selected = NormalizeLanguage(codeValue.GetString());
                        language = selected;
                        settings.DefaultLanguage = selected;
                        SaveSettings();
                        var index = Array.FindIndex(Languages, x => x.Code == selected);
                        if (languagePicker.SelectedIndex != index) languagePicker.SelectedIndex = index;
                    }
                }
                catch { }
            };

            NavigateToGame();
        }
        catch (Exception ex)
        {
            connectionStatus.Text = "Launcher başlatılamadı";
            MessageBox.Show(this,
                "Yeni oyun penceresi başlatılamadı. Microsoft Edge WebView2 Runtime kurulu olmalı.\n\n" + ex.Message,
                "Launcher hatası", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private bool IsGameOrigin(Uri target) =>
        gameUri is not null &&
        target.Scheme == Uri.UriSchemeHttps &&
        target.Host.Equals(gameUri.Host, StringComparison.OrdinalIgnoreCase);

    private void NavigateToGame()
    {
        if (browser.CoreWebView2 is null || gameUri is null) return;
        var builder = new UriBuilder(gameUri);
        var query = System.Web.HttpUtility.ParseQueryString(builder.Query);
        query["lang"] = language;
        builder.Query = query.ToString() ?? "";
        internalNavigation = true;
        browser.CoreWebView2.Navigate(builder.Uri.ToString());
    }

    private static string NormalizeLanguage(string? code) =>
        Languages.Any(x => x.Code == (code ?? "").ToLowerInvariant())
            ? code!.ToLowerInvariant()
            : "tr";
}
