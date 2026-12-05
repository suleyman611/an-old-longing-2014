/* Shared language preference bridge for the existing An Old Longing 2014 client.
 * This module deliberately does not replace the game's own translation engine.
 */
(() => {
  'use strict';
  const LANGUAGES = [
    ['tr','Türkçe','🇹🇷'],['en','English','🇬🇧'],['de','Deutsch','🇩🇪'],
    ['fr','Français','🇫🇷'],['es','Español','🇪🇸'],['ru','Русский','🇷🇺'],
    ['pt','Português','🇵🇹'],['it','Italiano','🇮🇹'],['pl','Polski','🇵🇱'],
    ['nl','Nederlands','🇳🇱'],['ar','العربية','🇸🇦'],['zh','简体中文','🇨🇳'],
    ['ja','日本語','🇯🇵'],['ko','한국어','🇰🇷'],['hi','हिन्दी','🇮🇳'],
    ['el','Ελληνικά','🇬🇷'],['ro','Română','🇷🇴'],['cs','Čeština','🇨🇿'],
    ['sk','Slovenčina','🇸🇰'],['hu','Magyar','🇭🇺'],['bg','Български','🇧🇬'],
    ['uk','Українська','🇺🇦'],['sv','Svenska','🇸🇪'],['da','Dansk','🇩🇰'],
    ['no','Norsk','🇳🇴'],['fi','Suomi','🇫🇮'],['az','Azərbaycanca','🇦🇿'],
    ['fa','فارسی','🇮🇷'],['id','Bahasa Indonesia','🇮🇩'],['vi','Tiếng Việt','🇻🇳'],
    ['th','ไทย','🇹🇭'],['hr','Hrvatski','🇭🇷'],['sr','Српски','🇷🇸']
  ];
  const SUPPORTED = new Set(LANGUAGES.map(([code]) => code));
  const KEY = 'aol.language';
  const COUNTRY_KEY = 'aol.country';
  const COUNTRY_LANGUAGE = {
    TR:'tr', DE:'de', AT:'de', CH:'de', FR:'fr', ES:'es', MX:'es', AR:'es', CL:'es',
    RU:'ru', UA:'uk', PT:'pt', BR:'pt', IT:'it', PL:'pl', NL:'nl', BE:'nl',
    SA:'ar', AE:'ar', EG:'ar', IQ:'ar', JP:'ja', KR:'ko', CN:'zh', TW:'zh',
    IN:'hi', GR:'el', RO:'ro', CZ:'cs', SK:'sk', HU:'hu', BG:'bg', SE:'sv',
    DK:'da', NO:'no', FI:'fi', AZ:'az', IR:'fa', ID:'id', VN:'vi', TH:'th',
    HR:'hr', RS:'sr', GB:'en', US:'en', CA:'en', AU:'en', NZ:'en', IE:'en',
    NG:'en', ZA:'en', SG:'en', PH:'en', PK:'en', BD:'hi'
  };
  const params = new URLSearchParams(location.search);
  const fromUrl = (params.get('lang') || '').toLowerCase().split('-')[0];
  const readStored = key => { try { return localStorage.getItem(key) || ''; } catch { return ''; } };
  const fromStorage = readStored(KEY);
  const savedCountry = readStored(COUNTRY_KEY).toUpperCase();
  const COUNTRY_NAMES = {
    'TURKEY':'TR','TÜRKIYE':'TR','TURKIYE':'TR','GERMANY':'DE','DEUTSCHLAND':'DE',
    'AUSTRIA':'AT','ÖSTERREICH':'AT','SWITZERLAND':'CH','FRANCE':'FR','SPAIN':'ES',
    'MEXICO':'MX','ARGENTINA':'AR','CHILE':'CL','RUSSIA':'RU','UKRAINE':'UA',
    'PORTUGAL':'PT','BRAZIL':'BR','ITALY':'IT','POLAND':'PL','NETHERLANDS':'NL',
    'BELGIUM':'BE','SAUDI ARABIA':'SA','UNITED ARAB EMIRATES':'AE','EGYPT':'EG',
    'IRAQ':'IQ','JAPAN':'JP','SOUTH KOREA':'KR','KOREA, REPUBLIC OF':'KR',
    'CHINA':'CN','TAIWAN':'TW','INDIA':'IN','GREECE':'GR','ROMANIA':'RO',
    'CZECHIA':'CZ','CZECH REPUBLIC':'CZ','SLOVAKIA':'SK','HUNGARY':'HU',
    'BULGARIA':'BG','SWEDEN':'SE','DENMARK':'DK','NORWAY':'NO','FINLAND':'FI',
    'AZERBAIJAN':'AZ','IRAN':'IR','INDONESIA':'ID','VIETNAM':'VN','THAILAND':'TH',
    'CROATIA':'HR','SERBIA':'RS','UNITED KINGDOM':'GB','UNITED STATES':'US',
    'UNITED STATES OF AMERICA':'US','CANADA':'CA','AUSTRALIA':'AU','NEW ZEALAND':'NZ',
    'IRELAND':'IE','NIGERIA':'NG','SOUTH AFRICA':'ZA','SINGAPORE':'SG',
    'PHILIPPINES':'PH','PAKISTAN':'PK','BANGLADESH':'BD'
  };
  const normalizeCountry = value => {
    if (!value) return '';
    const raw = String(value).trim();
    if (/^[a-z]{2}$/i.test(raw)) return raw.toUpperCase();
    return COUNTRY_NAMES[raw.toLocaleUpperCase('en')] || '';
  };
  const countryFromForm = () => {
    const field = document.querySelector('select[name="country"],input[name="country"],select[name="countryCode"],input[name="countryCode"],select[name="country_code"],input[name="country_code"],[data-country-code]');
    if (!field) return '';
    return normalizeCountry(field.value || field.getAttribute('data-country-code') || '');
  };
  const browserLocales = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).filter(Boolean);
  const browserLanguage = browserLocales.map(value => value.toLowerCase().split(/[-_]/)[0]).find(code => SUPPORTED.has(code)) || '';
  const browserCountry = (() => {
    for (const value of browserLocales) {
      const match = String(value).match(/[-_]([a-z]{2})(?:$|[-_])/i);
      if (match && COUNTRY_LANGUAGE[match[1].toUpperCase()]) return match[1].toUpperCase();
    }
    return '';
  })();
  const detectedCountry = countryFromForm() || savedCountry || browserCountry;
  const detectedLanguage = COUNTRY_LANGUAGE[detectedCountry] || browserLanguage || 'tr';
  const initial = SUPPORTED.has(fromUrl) ? fromUrl : SUPPORTED.has(fromStorage) ? fromStorage : detectedLanguage;
  let current = initial;
  const saveDetectedCountry = country => {
    if (!country) return;
    try { localStorage.setItem(COUNTRY_KEY, country); } catch {}
  };
  saveDetectedCountry(detectedCountry);

  const persist = code => {
    current = SUPPORTED.has(code) ? code : 'tr';
    try { localStorage.setItem(KEY, current); } catch {}
    document.documentElement.lang = current;
    document.documentElement.dir = (current === 'ar' || current === 'fa') ? 'rtl' : 'ltr';
    window.AOL_LANGUAGE = current;
    document.querySelectorAll('a[href]').forEach(link => {
      try {
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || url.hash && !url.pathname) return;
        if (url.pathname === '/play/' || url.pathname === '/home/' || url.pathname === '/account/' || url.pathname === '/' || url.pathname.startsWith('/account/')) {
          url.searchParams.set('lang', current);
          link.href = url.pathname + url.search + url.hash;
        }
      } catch {}
    });
    document.dispatchEvent(new CustomEvent('aol:languagechange', { detail: { language: current } }));
    const select = document.getElementById('aol-language-select');
    if (select && select.value !== current) select.value = current;
  };

  const mount = () => {
    if (!document.body || document.getElementById('aol-language-control')) return;
    const wrap = document.createElement('label');
    wrap.id = 'aol-language-control';
    wrap.setAttribute('aria-label', 'Language / Dil');
    wrap.style.cssText = 'position:fixed;z-index:2147483000;right:14px;top:14px;display:flex;align-items:center;gap:7px;padding:7px 9px;border:1px solid #55747b;border-radius:9px;background:#0b202c;color:#f3f8f5;box-shadow:0 5px 18px #0006;font:12px system-ui,sans-serif';
    const icon = document.createElement('span');
    icon.textContent = '🌐';
    const select = document.createElement('select');
    select.id = 'aol-language-select';
    select.setAttribute('aria-label', 'Select language');
    select.style.cssText = 'max-width:145px;border:0;outline:0;background:#0b202c;color:inherit;font:inherit;cursor:pointer';
    for (const [code, name, flag] of LANGUAGES) {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = flag + ' ' + name;
      select.append(option);
    }
    select.addEventListener('change', () => {
      persist(select.value);
      const url = new URL(location.href);
      url.searchParams.set('lang', current);
      history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    });
    wrap.append(icon, select);
    document.body.append(wrap);
    select.value = current;
  };

  persist(initial);
  const watchCountryField = () => {
    const fields = document.querySelectorAll('select[name="country"],input[name="country"],select[name="countryCode"],input[name="countryCode"],select[name="country_code"],input[name="country_code"],[data-country-code]');
    fields.forEach(field => {
      if (field.dataset.aolCountryBound === '1') return;
      field.dataset.aolCountryBound = '1';
      field.addEventListener('change', () => {
        const country = normalizeCountry(field.value || field.getAttribute('data-country-code') || '');
        if (!country) return;
        saveDetectedCountry(country);
        // An explicit URL language or a previously selected language always wins.
        if (SUPPORTED.has(fromUrl) || SUPPORTED.has(fromStorage)) return;
        const language = COUNTRY_LANGUAGE[country];
        if (language && SUPPORTED.has(language)) persist(language);
      });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { mount(); watchCountryField(); }, { once: true });
  else { mount(); watchCountryField(); }
  new MutationObserver(watchCountryField).observe(document.documentElement, { childList: true, subtree: true });
  window.AOL_I18N = Object.freeze({
    languages: LANGUAGES.map(([code,name,flag]) => ({ code, name, flag })),
    getLanguage: () => current,
    setLanguage: code => {
      if (!SUPPORTED.has(code)) return false;
      persist(code);
      const url = new URL(location.href);
      url.searchParams.set('lang', code);
      location.assign(url.pathname + url.search + url.hash);
      return true;
    }
  });
})();