using System.Diagnostics;
using System.Drawing.Drawing2D;
using System.Net;
using System.Text.Json;

namespace AnOldLonging.Launcher;

internal sealed class LauncherSettings
{
    public string GameTitle { get; set; } = "An Old Longing 2014";
    public string Language { get; set; } = "tr";
    public string WebsiteUrl { get; set; } = "";
    public string AccountUrl { get; set; } = "";
    public string CommunityUrl { get; set; } = "";
    public string NewsUrl { get; set; } = "";
    public string ServerStatusUrl { get; set; } = "";
    public string GameExecutable { get; set; } = "../Windows-Client/SeaRetro.exe";
    public string GameArguments { get; set; } = "";
    public bool EnableAutoUpdate { get; set; } = false;
    public bool EnableGameLaunch { get; set; } = false;
    public bool LegacyEndpointsReplaced { get; set; } = false;
}

internal static class LauncherText
{
    public static readonly (string Code, string Name)[] Languages = {
        ("tr","Türkçe"),("en","English"),("de","Deutsch"),("fr","Français"),("es","Español"),
        ("pt","Português"),("ru","Русский"),("nl","Nederlands"),("pl","Polski"),("it","Italiano"),
        ("el","Ελληνικά"),("uk","Українська"),("cs","Čeština"),("sv","Svenska"),("ja","日本語")
    };
    private static readonly string[] Keys = { "subtitle","welcome","info","status","start","waiting","website","account","community","news","settings","updateNote","settingsTitle","save" };
    private static readonly Dictionary<string,string[]> Texts = new() {
        ["tr"] = new[] { "YENİ OYUN MERKEZİ  •  ÖZEL SUNUCU","DENİZLER SENİ BEKLİYOR","Sunucu bağlantısı hazırlanıyor. Sunucu ve web adreslerini ayarlardan tanımlayabilirsin.","SUNUCU DURUMU  •  Yapılandırılmadı","OYUNU BAŞLAT","SUNUCU BAĞLANTISI BEKLENİYOR","WEB SİTESİ","HESAP","TOPLULUK","HABERLER","AYARLAR","Otomatik güncelleme: KAPALI  |  Eski sunucuya yama isteği gönderilmez","Launcher Ayarları","KAYDET" },
        ["en"] = new[] { "NEW GAME CENTER  •  PRIVATE SERVER","THE SEAS ARE CALLING","Your server connection is being prepared. Configure server and website addresses in Settings.","SERVER STATUS  •  Not configured","PLAY NOW","WAITING FOR SERVER CONNECTION","WEBSITE","ACCOUNT","COMMUNITY","NEWS","SETTINGS","Auto-update: OFF  |  No patches are requested from legacy servers","Launcher Settings","SAVE" },
        ["de"] = new[] { "NEUES SPIELZENTRUM  •  PRIVATER SERVER","DIE MEERE RUFEN","Die Serververbindung wird vorbereitet. Server- und Website-Adressen unter Einstellungen festlegen.","SERVERSTATUS  •  Nicht konfiguriert","SPIEL STARTEN","WARTE AUF SERVERVERBINDUNG","WEBSITE","KONTO","COMMUNITY","NEUIGKEITEN","EINSTELLUNGEN","Automatische Updates: AUS  |  Keine Updates von alten Servern","Launcher-Einstellungen","SPEICHERN" },
        ["fr"] = new[] { "NOUVEAU CENTRE DE JEU  •  SERVEUR PRIVÉ","LES MERS VOUS ATTENDENT","La connexion au serveur est en préparation. Configurez les adresses dans les paramètres.","ÉTAT DU SERVEUR  •  Non configuré","JOUER","EN ATTENTE DU SERVEUR","SITE WEB","COMPTE","COMMUNAUTÉ","ACTUALITÉS","PARAMÈTRES","Mise à jour automatique : DÉSACTIVÉE  |  Aucun correctif des anciens serveurs","Paramètres du Launcher","ENREGISTRER" },
        ["es"] = new[] { "CENTRO DE JUEGO  •  SERVIDOR PRIVADO","LOS MARES TE ESPERAN","La conexión se está preparando. Configura las direcciones del servidor y del sitio en Ajustes.","ESTADO DEL SERVIDOR  •  Sin configurar","JUGAR","ESPERANDO AL SERVIDOR","SITIO WEB","CUENTA","COMUNIDAD","NOTICIAS","AJUSTES","Actualización automática: DESACTIVADA  |  Sin parches de servidores antiguos","Ajustes del Launcher","GUARDAR" },
        ["pt"] = new[] { "CENTRO DE JOGO  •  SERVIDOR PRIVADO","OS MARES ESTÃO À TUA ESPERA","A ligação está a ser preparada. Configura os endereços do servidor e do site nas Definições.","ESTADO DO SERVIDOR  •  Não configurado","JOGAR","À ESPERA DO SERVIDOR","SITE","CONTA","COMUNIDADE","NOTÍCIAS","DEFINIÇÕES","Atualização automática: DESATIVADA  |  Sem atualizações de servidores antigos","Definições do Launcher","GUARDAR" },
        ["ru"] = new[] { "ИГРОВОЙ ЦЕНТР  •  ЧАСТНЫЙ СЕРВЕР","МОРЯ ЖДУТ ТЕБЯ","Подключение готовится. Укажите адреса сервера и сайта в настройках.","СТАТУС СЕРВЕРА  •  Не настроен","ИГРАТЬ","ОЖИДАНИЕ ПОДКЛЮЧЕНИЯ","САЙТ","АККАУНТ","СООБЩЕСТВО","НОВОСТИ","НАСТРОЙКИ","Автообновление: ВЫКЛ.  |  Обновления со старых серверов не запрашиваются","Настройки Launcher","СОХРАНИТЬ" },
        ["nl"] = new[] { "NIEUW GAMECENTRUM  •  PRIVÉSERVER","DE ZEE WACHT OP JE","De serververbinding wordt voorbereid. Stel server- en websiteadressen in bij Instellingen.","SERVERSTATUS  •  Niet ingesteld","START SPEL","WACHT OP SERVERVERBINDING","WEBSITE","ACCOUNT","COMMUNITY","NIEUWS","INSTELLINGEN","Automatische updates: UIT  |  Geen patches van oude servers","Launcher-instellingen","OPSLAAN" },
        ["pl"] = new[] { "NOWE CENTRUM GRY  •  SERWER PRYWATNY","MORZA NA CIEBIE CZEKAJĄ","Trwa przygotowanie połączenia. Skonfiguruj adres serwera i strony w Ustawieniach.","STATUS SERWERA  •  Nie skonfigurowano","GRAJ","OCZEKIWANIE NA SERWER","STRONA","KONTO","SPOŁECZNOŚĆ","WIADOMOŚCI","USTAWIENIA","Automatyczne aktualizacje: WYŁ.  |  Brak łatek ze starych serwerów","Ustawienia Launchera","ZAPISZ" },
        ["it"] = new[] { "CENTRO DI GIOCO  •  SERVER PRIVATO","I MARI TI ASPETTANO","La connessione è in preparazione. Configura gli indirizzi del server e del sito nelle Impostazioni.","STATO SERVER  •  Non configurato","GIOCA","IN ATTESA DEL SERVER","SITO WEB","ACCOUNT","COMMUNITY","NOTIZIE","IMPOSTAZIONI","Aggiornamento automatico: DISATTIVATO  |  Nessuna patch dai vecchi server","Impostazioni Launcher","SALVA" },
        ["el"] = new[] { "ΚΕΝΤΡΟ ΠΑΙΧΝΙΔΙΟΥ  •  ΙΔΙΩΤΙΚΟΣ SERVER","ΟΙ ΘΑΛΑΣΣΕΣ ΣΕ ΠΕΡΙΜΕΝΟΥΝ","Η σύνδεση προετοιμάζεται. Ρύθμισε τις διευθύνσεις server και ιστοτόπου στις Ρυθμίσεις.","ΚΑΤΑΣΤΑΣΗ SERVER  •  Δεν έχει ρυθμιστεί","ΠΑΙΞΕ","ΑΝΑΜΟΝΗ ΣΥΝΔΕΣΗΣ","ΙΣΤΟΤΟΠΟΣ","ΛΟΓΑΡΙΑΣΜΟΣ","ΚΟΙΝΟΤΗΤΑ","ΝΕΑ","ΡΥΘΜΙΣΕΙΣ","Αυτόματη ενημέρωση: ΑΝΕΝΕΡΓΗ  |  Χωρίς ενημερώσεις από παλιούς server","Ρυθμίσεις Launcher","ΑΠΟΘΗΚΕΥΣΗ" },
        ["uk"] = new[] { "ІГРОВИЙ ЦЕНТР  •  ПРИВАТНИЙ СЕРВЕР","МОРЯ ЧЕКАЮТЬ НА ТЕБЕ","Підключення готується. Налаштуйте адреси сервера та сайту в параметрах.","СТАН СЕРВЕРА  •  Не налаштовано","ГРАТИ","ОЧІКУВАННЯ ПІДКЛЮЧЕННЯ","ВЕБСАЙТ","ОБЛІКОВИЙ ЗАПИС","СПІЛЬНОТА","НОВИНИ","НАЛАШТУВАННЯ","Автооновлення: ВИМКНЕНО  |  Без оновлень зі старих серверів","Налаштування Launcher","ЗБЕРЕГТИ" },
        ["cs"] = new[] { "HERNÍ CENTRUM  •  SOUKROMÝ SERVER","MOŘE TĚ OČEKÁVAJÍ","Připojení se připravuje. Nastav adresy serveru a webu v Nastavení.","STAV SERVERU  •  Nenastaveno","HRÁT","ČEKÁNÍ NA SERVER","WEB","ÚČET","KOMUNITA","NOVINKY","NASTAVENÍ","Automatické aktualizace: VYPNUTO  |  Žádné opravy ze starých serverů","Nastavení Launcheru","ULOŽIT" },
        ["sv"] = new[] { "SPELCENTER  •  PRIVAT SERVER","HAVEN VÄNTAR PÅ DIG","Serveranslutningen förbereds. Ange server- och webbadresser i Inställningar.","SERVERSTATUS  •  Inte konfigurerad","SPELA","VÄNTAR PÅ SERVERANSLUTNING","WEBBPLATS","KONTO","COMMUNITY","NYHETER","INSTÄLLNINGAR","Automatiska uppdateringar: AV  |  Inga uppdateringar från äldre servrar","Launcher-inställningar","SPARA" },
        ["ja"] = new[] { "ゲームセンター  •  プライベートサーバー","海があなたを待っています","サーバー接続を準備しています。設定でサーバーとウェブサイトのアドレスを指定してください。","サーバー状態  •  未設定","プレイ","サーバー接続待ち","ウェブサイト","アカウント","コミュニティ","ニュース","設定","自動更新：オフ  |  旧サーバーからパッチを取得しません","ランチャー設定","保存" }
    };
    public static string Get(string language, string key)
    {
        int index = Array.IndexOf(Keys, key);
        if (index < 0) return key;
        var code = Texts.ContainsKey(language) ? language : "en";
        return Texts[code][index];
    }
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
    private readonly ComboBox languageSelector = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 150 };
    private readonly Dictionary<string, Control> localized = new();
    private void Localize(Control control, string key) { localized[key] = control; control.Text = LauncherText.Get(settings.Language, key); }
    private void ApplyLanguage() { foreach (var item in localized) item.Value.Text = LauncherText.Get(settings.Language, item.Key); Text = settings.GameTitle + " | Launcher"; }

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
        ApplyLanguage();
        UpdateLaunchState();
        pulse.Tick += async (_, _) => await RefreshServerStatus();
        pulse.Start();
        Shown += async (_, _) => await RefreshServerStatus();
    }

    private void BuildUi()
    {
        var header = new Panel { Dock = DockStyle.Top, Height = 112, BackColor = Color.FromArgb(7, 14, 23), Padding = new Padding(34, 20, 30, 12) };
        var title = new Label { Text = settings.GameTitle, Font = new Font("Segoe UI", 25, FontStyle.Bold), AutoSize = true, ForeColor = Color.White, Location = new Point(28, 18) };
        var subtitle = new Label { Text = "", Font = new Font("Segoe UI", 9, FontStyle.Bold), AutoSize = true, ForeColor = Accent, Location = new Point(32, 64) };
        header.Controls.Add(title); Localize(subtitle, "subtitle"); header.Controls.Add(subtitle);
        languageSelector.Items.AddRange(LauncherText.Languages.Select(x => x.Name).ToArray());
        languageSelector.SelectedIndex = Math.Max(0, Array.FindIndex(LauncherText.Languages, x => x.Code == settings.Language));
        languageSelector.Location = new Point(760, 38); languageSelector.Anchor = AnchorStyles.Top | AnchorStyles.Right;
        languageSelector.SelectedIndexChanged += (_, _) => { if (languageSelector.SelectedIndex < 0) return; settings.Language = LauncherText.Languages[languageSelector.SelectedIndex].Code; SaveSettings(); ApplyLanguage(); UpdateLaunchState(); _ = RefreshServerStatus(); };
        header.Controls.Add(languageSelector); Controls.Add(header);

        var hero = new Panel { Location = new Point(34, 142), Size = new Size(896, 245), BackColor = Panel };
        hero.Paint += (_, e) => { using var p = new Pen(Color.FromArgb(42, 72, 91)); e.Graphics.DrawRectangle(p, 0, 0, hero.Width - 1, hero.Height - 1); };
        var welcome = new Label { Text = "", Font = new Font("Segoe UI", 22, FontStyle.Bold), AutoSize = true, ForeColor = Color.White, Location = new Point(30, 28) };
        var info = new Label { Text = "", Font = new Font("Segoe UI", 10), ForeColor = Muted, AutoSize = false, Size = new Size(780, 42), Location = new Point(34, 80) };
        status.Text = "SUNUCU DURUMU  •  Yapılandırılmadı"; status.ForeColor = Color.FromArgb(245, 190, 90); status.Font = new Font("Segoe UI", 10, FontStyle.Bold); status.AutoSize = true; status.Location = new Point(34, 143);
        play.Text = "OYUNU BAŞLAT"; play.Location = new Point(34, 177); play.Size = new Size(210, 48); play.FlatStyle = FlatStyle.Flat; play.FlatAppearance.BorderSize = 0; play.BackColor = Accent; play.ForeColor = Color.FromArgb(4, 18, 25); play.Font = new Font("Segoe UI", 11, FontStyle.Bold); play.Click += (_, _) => StartGame();
        Localize(welcome, "welcome"); Localize(info, "info"); Localize(play, "start");
        hero.Controls.Add(welcome); hero.Controls.Add(info); hero.Controls.Add(status); hero.Controls.Add(play); Controls.Add(hero);

        var links = new Panel { Location = new Point(34, 410), Size = new Size(896, 92), BackColor = Panel };
        AddLink(links, "website", 24, () => OpenUrl(settings.WebsiteUrl));
        AddLink(links, "account", 238, () => OpenUrl(settings.AccountUrl));
        AddLink(links, "community", 452, () => OpenUrl(settings.CommunityUrl));
        AddLink(links, "news", 666, () => OpenUrl(settings.NewsUrl));
        Controls.Add(links);

        var settingsButton = new Button { Text = "", Location = new Point(34, 526), Size = new Size(130, 40), FlatStyle = FlatStyle.Flat, BackColor = Color.FromArgb(28, 47, 65), ForeColor = Color.White };
        Localize(settingsButton, "settings"); settingsButton.FlatAppearance.BorderColor = Color.FromArgb(57, 86, 105); settingsButton.Click += (_, _) => OpenSettings(); Controls.Add(settingsButton);
        var note = new Label { Text = "", AutoSize = true, ForeColor = Muted, Location = new Point(184, 537), Font = new Font("Segoe UI", 9) }; Localize(note, "updateNote"); Controls.Add(note);
    }

    private void AddLink(Control parent, string key, int x, Action action)
    {
        var b = new Button { Text = LauncherText.Get(settings.Language, key), Location = new Point(x, 24), Size = new Size(180, 44), FlatStyle = FlatStyle.Flat, BackColor = Color.FromArgb(27, 48, 66), ForeColor = Color.White, Font = new Font("Segoe UI", 9, FontStyle.Bold) };
        Localize(b, key); b.FlatAppearance.BorderColor = Color.FromArgb(49, 78, 96); b.Click += (_, _) => action(); parent.Controls.Add(b);
    }

    private void LoadSettings()
    {
        try
        {
            if (File.Exists(settingsPath)) settings = JsonSerializer.Deserialize<LauncherSettings>(File.ReadAllText(settingsPath)) ?? new();
            if (!LauncherText.Languages.Any(x => x.Code == settings.Language)) settings.Language = "tr";
            if (!File.Exists(settingsPath)) SaveSettings();
        }
        catch { MessageBox.Show("launcher.settings.json okunamadı. Varsayılan ayarlar kullanılacak.", "Launcher", MessageBoxButtons.OK, MessageBoxIcon.Warning); settings = new(); }
    }

    private void SaveSettings() => File.WriteAllText(settingsPath, JsonSerializer.Serialize(settings, new JsonSerializerOptions { WriteIndented = true }));

    private void UpdateLaunchState()
    {
        bool ready = settings.EnableGameLaunch && settings.LegacyEndpointsReplaced && !settings.EnableAutoUpdate;
        play.Enabled = ready;
        play.Text = ready ? LauncherText.Get(settings.Language, "start") : LauncherText.Get(settings.Language, "waiting");
        if (!settings.LegacyEndpointsReplaced) status.Text = LauncherText.Get(settings.Language, "status") + "  •  " + (settings.Language == "tr" ? "Eski istemci bağlantıları henüz değiştirilmedi" : "Legacy client endpoints are not verified");
        else if (!settings.EnableGameLaunch) status.Text = LauncherText.Get(settings.Language, "status") + "  •  " + (settings.Language == "tr" ? "Oyun başlatma ayarlardan etkinleştirilmeli" : "Game launch must be enabled in Settings");
        else status.Text = LauncherText.Get(settings.Language, "status") + "  •  " + (settings.Language == "tr" ? "Kontrol ediliyor…" : "Checking…");
    }

    private async Task RefreshServerStatus()
    {
        if (string.IsNullOrWhiteSpace(settings.ServerStatusUrl)) return;
        try
        {
            using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(3) };
            using var response = await client.GetAsync(settings.ServerStatusUrl);
            status.Text = response.IsSuccessStatusCode ? LauncherText.Get(settings.Language, "status") + "  •  " + (settings.Language == "tr" ? "Çevrimiçi" : "Online") : LauncherText.Get(settings.Language, "status") + $"  •  HTTP {(int)response.StatusCode}";
            status.ForeColor = response.IsSuccessStatusCode ? Color.FromArgb(96, 220, 160) : Color.FromArgb(245, 150, 110);
        }
        catch { status.Text = LauncherText.Get(settings.Language, "status") + "  •  " + (settings.Language == "tr" ? "Erişilemiyor / henüz yapılandırılmadı" : "Unavailable / not configured"); status.ForeColor = Color.FromArgb(245, 190, 90); }
    }

    private void StartGame()
    {
        if (!settings.EnableGameLaunch || !settings.LegacyEndpointsReplaced || settings.EnableAutoUpdate)
        {
            MessageBox.Show("Güvenlik için oyun başlatma kapalı. Önce özel sunucu adresleri ve oyun istemcisinin bağlantıları doğrulanmalı. Eski güncelleme sistemi etkinleştirilmeyecek.", "Sunucu kurulumu tamamlanmadı", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }
        var exe = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, settings.GameExecutable));
        if (!File.Exists(exe)) { MessageBox.Show("Oyun dosyası bulunamadı:
" + exe, "Başlatma hatası", MessageBoxButtons.OK, MessageBoxIcon.Error); return; }
        try { var start = new ProcessStartInfo { FileName = exe, Arguments = settings.GameArguments, WorkingDirectory = Path.GetDirectoryName(exe)!, UseShellExecute = false }; start.Environment["AOL_LANGUAGE"] = settings.Language; Process.Start(start); }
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
        var builder = new UriBuilder(uri);
        var query = builder.Query.TrimStart('?');
        var languageParameter = "lang=" + Uri.EscapeDataString(settings.Language);
        builder.Query = string.IsNullOrEmpty(query) ? languageParameter : query + "&" + languageParameter;
        Process.Start(new ProcessStartInfo(builder.Uri.ToString()) { UseShellExecute = true });
    }

    private void OpenSettings()
    {
        using var f = new SettingsForm(settings);
        if (f.ShowDialog(this) == DialogResult.OK) { settings = f.Result; SaveSettings(); languageSelector.SelectedIndex = Math.Max(0, Array.FindIndex(LauncherText.Languages, x => x.Code == settings.Language)); ApplyLanguage(); UpdateLaunchState(); _ = RefreshServerStatus(); }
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
        Text = LauncherText.Get(source.Language, "settingsTitle"); Size = new Size(720, 650); StartPosition = FormStartPosition.CenterParent; BackColor = Color.FromArgb(13, 24, 36); ForeColor = Color.White; FormBorderStyle = FormBorderStyle.FixedDialog; MaximizeBox = false;
        var labels = new (string Key, string Label)[] { ("WebsiteUrl", "Yeni web sitesi"), ("AccountUrl", "Üyelik / giriş"), ("CommunityUrl", "Topluluk"), ("NewsUrl", "Haberler"), ("ServerStatusUrl", "Sunucu durum API adresi"), ("GameExecutable", "Oyun EXE yolu (göreli)"), ("GameArguments", "Oyun başlatma parametreleri") };
        int y = 20;
        foreach (var item in labels)
        {
            Controls.Add(new Label { Text = item.Label, Location = new Point(22, y + 5), Size = new Size(205, 25), ForeColor = Color.Gainsboro });
            var box = new TextBox { Location = new Point(235, y), Size = new Size(445, 27), Text = GetValue(Result, item.Key), BackColor = Color.FromArgb(25, 42, 58), ForeColor = Color.White, BorderStyle = BorderStyle.FixedSingle };
            fields[item.Key] = box; Controls.Add(box); y += 48;
        }
        enableLaunch.Location = new Point(22, y + 5); enableLaunch.AutoSize = true; enableLaunch.Checked = Result.EnableGameLaunch; Controls.Add(enableLaunch); y += 36;
        legacyReplaced.Location = new Point(22, y + 5); legacyReplaced.AutoSize = true; legacyReplaced.Checked = Result.LegacyEndpointsReplaced; Controls.Add(legacyReplaced); y += 48;
        Controls.Add(new Label { Text = "Otomatik güncelleme bu yeni Launcher'da kapalı tutulur. Eski launcher kullanılmaz.", Location = new Point(22, y), Size = new Size(650, 28), ForeColor = Color.FromArgb(95, 205, 190) });
        var save = new Button { Text = LauncherText.Get(source.Language, "save"), Location = new Point(535, 550), Size = new Size(145, 42), DialogResult = DialogResult.OK, BackColor = Color.FromArgb(25, 174, 190), ForeColor = Color.Black, FlatStyle = FlatStyle.Flat };
        save.Click += (_, _) => { foreach (var pair in fields) SetValue(Result, pair.Key, pair.Value.Text.Trim()); Result.EnableAutoUpdate = false; Result.EnableGameLaunch = enableLaunch.Checked; Result.LegacyEndpointsReplaced = legacyReplaced.Checked; };
        Controls.Add(save); AcceptButton = save;
    }

    private static string GetValue(LauncherSettings s, string key) => key switch { "WebsiteUrl" => s.WebsiteUrl, "AccountUrl" => s.AccountUrl, "CommunityUrl" => s.CommunityUrl, "NewsUrl" => s.NewsUrl, "ServerStatusUrl" => s.ServerStatusUrl, "GameExecutable" => s.GameExecutable, "GameArguments" => s.GameArguments, _ => "" };
    private static void SetValue(LauncherSettings s, string key, string value) { switch (key) { case "WebsiteUrl": s.WebsiteUrl = value; break; case "AccountUrl": s.AccountUrl = value; break; case "CommunityUrl": s.CommunityUrl = value; break; case "NewsUrl": s.NewsUrl = value; break; case "ServerStatusUrl": s.ServerStatusUrl = value; break; case "GameExecutable": s.GameExecutable = value; break; case "GameArguments": s.GameArguments = value; break; } }
}
