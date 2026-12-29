'use strict';

(() => {
  const languages = {
    en: ['English', 'Website language'],
    es: ['Español', 'Idioma de la web'],
    'pt-BR': ['Português (Brasil)', 'Idioma do site'],
    fr: ['Français', 'Langue du site'],
    de: ['Deutsch', 'Websitesprache'],
    it: ['Italiano', 'Lingua del sito'],
  };
  const catalogs = {};
  const pending = new Map();
  const storageKey = 'usmproject.site-language';
  const source = normalizeLanguage(document.documentElement.lang) || 'en';
  const base = new URL('.', document.currentScript.src);
  const root = new URL('../', base);
  const normalize = text => text.trim().replace(/\s+/g, ' ');
  const ignored = 'code, pre, kbd, svg, script, style, noscript, [data-i18n-ignore], [data-i18n-dynamic]';
  let language = source;
  let requested = 0;

  function normalizeLanguage(value) {
    const code = (value || '').toLowerCase().split('-')[0];
    return code === 'pt' ? 'pt-BR' : (Object.hasOwn(languages, code) ? code : '');
  }

  function savedLanguage() {
    try { return normalizeLanguage(localStorage.getItem(storageKey)); }
    catch { return ''; }
  }

  function t(text, values = {}) {
    if (typeof text !== 'string' || !text.trim()) return text;
    const key = normalize(text);
    const catalog = catalogs[language];
    const translation = catalog && Object.hasOwn(catalog, key) ? catalog[key] : key;
    return translation.replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(values, name) ? values[name] : match);
  }

  function url(href) {
    if (!href || href.startsWith('#')) return href;
    const target = new URL(href, location.href);
    if (target.origin !== root.origin || !target.pathname.startsWith(root.pathname)) return href;
    if (!/\/$|\.html$/.test(target.pathname)) return href;
    target.searchParams.set('lang', language);
    return target.href;
  }

  function load(code) {
    if (catalogs[code]) return Promise.resolve();
    if (!pending.has(code)) {
      const script = document.createElement('script');
      script.src = new URL(`${code}.js`, base).href;
      const loaded = new Promise((resolve, reject) => {
        script.onload = () => catalogs[code] ? resolve() : reject(new Error(code));
        script.onerror = reject;
      }).finally(() => { pending.delete(code); script.remove(); });
      pending.set(code, loaded);
      document.head.append(script);
    }
    return pending.get(code);
  }

  window.USM_I18N = { catalogs, t, url, get language() { return language; } };

  const texts = [];
  const attributes = [];
  const inlineLanguages = [...document.querySelectorAll('[lang]')].map(node => [node, node.lang]);
  const links = [];
  function collect(container) {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const raw = node.nodeValue;
      if (!raw.trim() || node.parentElement?.closest(`${ignored}, .brand`)) continue;
      texts.push([node, raw]);
    }
    for (const node of container.querySelectorAll('[aria-label], [alt], [title], [placeholder], meta[content]')) {
      if (node.parentElement?.closest(ignored) || node.closest('[data-i18n-ignore],svg')) continue;
      for (const name of ['aria-label', 'alt', 'title', 'placeholder', 'content']) {
        const raw = node.getAttribute(name);
        if (name === 'content' && !['description', 'og:title', 'og:description', 'og:image:alt', 'twitter:image:alt'].includes(node.name || node.getAttribute('property'))) continue;
        if (raw?.trim()) attributes.push([node, name, raw]);
      }
    }
    for (const link of container.querySelectorAll('a[href]')) links.push([link, link.getAttribute('href')]);
    for (const template of container.querySelectorAll('template')) collect(template.content);
  }
  collect(document);

  const picker = document.createElement('div');
  picker.className = 'website-language';
  const label = document.createElement('label');
  label.htmlFor = 'website-language';
  const select = document.createElement('select');
  select.id = label.htmlFor;
  for (const [code, [name]] of Object.entries(languages)) {
    const option = new Option(name, code);
    option.lang = code;
    select.add(option);
  }
  const status = document.createElement('span');
  status.className = 'website-language-status';
  status.setAttribute('aria-live', 'polite');
  picker.append(label, select, status);
  document.querySelector('header .wrap').append(picker);

  function updatePicker(code) {
    label.textContent = languages[code][1];
    label.lang = code;
    select.value = code;
  }

  async function activate(code, save = false) {
    const request = ++requested;
    status.textContent = '';
    try { await load(code); }
    catch {
      if (request !== requested) return;
      updatePicker(language);
      status.textContent = t('The selected language could not be loaded.');
      return;
    }
    if (request !== requested) return;
    language = code;
    for (const [node, raw] of texts) {
      const rendered = t(raw);
      node.nodeValue = rendered === normalize(raw) ? raw : raw.replace(raw.trim(), rendered);
    }
    for (const [node, name, raw] of attributes) node.setAttribute(name, t(raw));
    for (const [node, original] of inlineLanguages) {
      if (!node.closest(ignored)) node.lang = code;
      else node.lang = original;
    }
    document.documentElement.lang = code;
    for (const [link, href] of links) {
      // Preserve destinations updated by the download and scene controls.
      if (link.matches('[data-i18n-ignore], [data-package], #latest-release, .files a')) continue;
      link.setAttribute('href', url(href));
    }
    updatePicker(code);
    if (save) {
      try { localStorage.setItem(storageKey, code); } catch { /* URL query works without storage. */ }
      const state = new URL(location.href);
      state.searchParams.set('lang', code);
      try { history.replaceState(history.state, '', state); } catch { /* Keep the active language on file previews. */ }
    }
    document.dispatchEvent(new Event('usm-languagechange'));
  }

  const queryLanguage = normalizeLanguage(new URLSearchParams(location.search).get('lang'));
  const browserLanguage = (navigator.languages || [navigator.language]).map(normalizeLanguage).find(Boolean);
  updatePicker(source);
  select.addEventListener('change', () => activate(select.value, true));
  activate(queryLanguage || savedLanguage() || browserLanguage || source);
})();
