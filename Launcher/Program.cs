using System.Diagnostics;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace AnOldLonging.Launcher;

internal sealed class LauncherSettings
{
    public string GameTitle { get; set; } = "An Old Longing 2014";
    public string HomeUrl { get; set; } = "https://an-old-longing-2014.vercel.app/play/?lang=tr";
    public string DefaultLanguage { get; set; } = "tr";
    public int WindowWidth { get; set; } = 1360;
    public int WindowHeight { get; set; } = 860;
    public bool AllowExternalLinks { get; set; } = true;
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

    private readonly string settingsPath = Path.Combine(AppContext.BaseDirectory, "launcher.settings.json");
    private readonly string userDataPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AnOldLonging2014", "WebView2");
    private readonly LauncherSettings settings;
    private readonly WebView2 browser = new() { Dock = DockStyle.Fill };
    private readonly ComboBox languagePicker = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 150 };
    private readonly Label status = new() { AutoSize = true, ForeColor = Color.FromArgb(175, 198, 214), Text = "Bağlantı hazırlanıyor…" };
    private string currentLanguage = "tr";
    private Uri? homeUri;

    public LauncherWindow()
    {
        settings = LoadSettings();
        currentLanguage = NormalizeLanguage(settings.DefaultLanguage);
        Text = settings.GameTitle + " — Launcher";
        MinimumSize = new Size(900, 620);
        Size = new Size(Math.Clamp(settings.WindowWidth, 900, 2400), Math.Clamp(settings.WindowHeight, 620, 1600));
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(8, 19, 30);
        BuildChrome();
        Shown += async (_, _) => await InitializeBrowserAsync();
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

    private void BuildChrome()
    {
        var bar = new Panel
        {
            Dock = DockStyle.Top, Height = 48, BackColor = Color.FromArgb(9, 25, 38),
            Padding = new Padding(12, 7, 12, 7)
        };
        var brand = new Label
        {
            Text = settings.GameTitle, Dock = DockStyle.Left, Width = 300,
            TextAlign = ContentAlignment.MiddleLeft, ForeColor = Color.White,
            Font = new Font("Segoe UI", 10, FontStyle.Bold)
        };
        languagePicker.Items.AddRange(Languages.Select(x => x.Name).ToArray());
        languagePicker.SelectedIndex = Array.FindIndex(Languages, x => x.Code == currentLanguage);
        languagePicker.Dock = DockStyle.Right;
        languagePicker.SelectedIndexChanged += (_, _) =>
        {
            if (languagePicker.SelectedIndex < 0) return;
            currentLanguage = Languages[languagePicker.SelectedIndex].Code;
            settings.DefaultLanguage = currentLanguage;
            try { File.WriteAllText(settingsPath, JsonSerializer.Serialize(settings, new JsonSerializerOptions { WriteIndented = true })); } catch { }
            NavigateWithLanguage();
        };
        status.Dock = DockStyle.Fill;
        status.TextAlign = ContentAlignment.MiddleLeft;
        bar.Controls.Add(status);
        bar.Controls.Add(languagePicker);
        bar.Controls.Add(brand);
        Controls.Add(browser);
        Controls.Add(bar);
    }

    private async Task InitializeBrowserAsync()
    {
        try
        {
            Directory.CreateDirectory(userDataPath);
            var environment = await CoreWebView2Environment.CreateAsync(null, userDataPath);
            await browser.EnsureCoreWebView2Async(environment);
            browser.CoreWebView2.Settings.AreDefaultContextMenusEnabled = true;
            browser.CoreWebView2.Settings.IsStatusBarEnabled = false;
            browser.CoreWebView2.Settings.AreDevToolsEnabled = false;
            browser.CoreWebView2.WebMessageReceived += (_, e) =>
            {
                try
                {
                    using var message = JsonDocument.Parse(e.WebMessageAsJson);
                    if (message.RootElement.TryGetProperty("type", out var type) && type.GetString() == "language" &&
                        message.RootElement.TryGetProperty("code", out var codeElement))
                    {
                        var code = codeElement.GetString();
                        if (Languages.Any(x => x.Code == code))
                        {
                            currentLanguage = code!;
                            settings.DefaultLanguage = currentLanguage;
                            File.WriteAllText(settingsPath, JsonSerializer.Serialize(settings, new JsonSerializerOptions { WriteIndented = true }));
                            var selected = Array.FindIndex(Languages, x => x.Code == currentLanguage);
                            if (languagePicker.SelectedIndex != selected) languagePicker.SelectedIndex = selected;
                        }
                    }
                }
                catch { }
            };
            await browser.CoreWebView2.AddScriptToExecuteOnDocumentCreatedAsync(
                "window.addEventListener('aol:languagechange',e=>{try{chrome.webview.postMessage({type:'language',code:e.detail.language})}catch(_){}});" +
                "window.addEventListener('DOMContentLoaded',()=>{try{chrome.webview.postMessage({type:'language',code:localStorage.getItem('aol.language')||document.documentElement.lang||'tr'})}catch(_){}});");
            browser.CoreWebView2.NavigationStarting += (_, e) =>
            {
                if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var target) &&
                    homeUri is not null && target.Host.Equals(homeUri.Host, StringComparison.OrdinalIgnoreCase))
                {
                    status.Text = "Oyun sayfası yükleniyor…";
                    return;
                }
                if (Uri.TryCreate(e.Uri, UriKind.Absolute, out target) &&
                    (target.Scheme == Uri.UriSchemeHttps || target.Scheme == Uri.UriSchemeHttp))
                {
                    e.Cancel = true;
                    if (settings.AllowExternalLinks)
                        Process.Start(new ProcessStartInfo(target.ToString()) { UseShellExecute = true });
                }
            };
            browser.CoreWebView2.NavigationCompleted += (_, e) =>
            {
                status.Text = e.IsSuccess ? "Bağlandı" : "Sayfa yüklenemedi";
                if (!e.IsSuccess)
                    MessageBox.Show(this, "Oyun sayfası açılamadı. İnternet bağlantısını ve HomeUrl ayarını kontrol et.",
                        "Bağlantı hatası", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            };
            browser.CoreWebView2.NewWindowRequested += (_, e) =>
            {
                e.Handled = true;
                if (settings.AllowExternalLinks && Uri.TryCreate(e.Uri, UriKind.Absolute, out var target) &&
                    (target.Scheme == Uri.UriSchemeHttps || target.Scheme == Uri.UriSchemeHttp))
                    Process.Start(new ProcessStartInfo(target.ToString()) { UseShellExecute = true });
            };

            if (!Uri.TryCreate(settings.HomeUrl, UriKind.Absolute, out homeUri) ||
                (homeUri.Scheme != Uri.UriSchemeHttps && homeUri.Scheme != Uri.UriSchemeHttp))
                throw new InvalidOperationException("launcher.settings.json içindeki HomeUrl geçerli bir HTTPS/HTTP adresi değil.");

            NavigateWithLanguage();
        }
        catch (Exception ex)
        {
            status.Text = "WebView2 başlatılamadı";
            MessageBox.Show(this,
                "Yeni Launcher başlatılamadı. Microsoft Edge WebView2 Runtime kurulu olmalı.\n\n" + ex.Message,
                "Launcher hatası", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private void NavigateWithLanguage()
    {
        if (browser.CoreWebView2 is null || homeUri is null) return;
        var builder = new UriBuilder(homeUri);
        var query = System.Web.HttpUtility.ParseQueryString(builder.Query);
        query["lang"] = currentLanguage;
        builder.Query = query.ToString() ?? "";
        browser.CoreWebView2.Navigate(builder.Uri.ToString());
    }

    private static string NormalizeLanguage(string? code) =>
        Languages.Any(x => x.Code == (code ?? "").ToLowerInvariant()) ? code!.ToLowerInvariant() : "tr";
}
