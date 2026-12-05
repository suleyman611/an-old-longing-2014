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
  const params = new URLSearchParams(location.search);
  const fromUrl = (params.get('lang') || '').toLowerCase().split('-')[0];
  const fromStorage = (() => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } })();
  const initial = SUPPORTED.has(fromUrl) ? fromUrl : SUPPORTED.has(fromStorage) ? fromStorage : 'tr';
  let current = initial;

  const persist = code => {
    current = SUPPORTED.has(code) ? code : 'tr';
    try { localStorage.setItem(KEY, current); } catch {}
    document.documentElement.lang = current;
    document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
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