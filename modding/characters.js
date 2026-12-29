'use strict';

(() => {
  const characters = window.USM_CHARACTERS;
  const assets = window.USM_ASSETS;
  const detail = document.getElementById('character-detail');
  if (!characters || !assets) {
    const message = document.createElement('p');
    message.textContent = 'No se pudo cargar el catálogo de personajes. Volvé a cargar la página.';
    document.querySelector('.character-tools').before(message);
    return;
  }

  const search = document.getElementById('character-search');
  const filters = document.getElementById('character-filters');
  const list = document.getElementById('character-list');
  const count = document.getElementById('character-count');
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const link = (text, href, className) => {
    const node = element('a', text, className);
    node.href = href;
    return node;
  };
  const key = (type, name, pack) => `${type}/${pack}/${name.toUpperCase()}`;
  const records = new Map();
  const meshPacks = new Map();
  for (const row of assets.rows) {
    const [type, name, , pack] = row;
    if (!name || (type !== 'T1' && type !== 'T3')) continue;
    records.set(key(type, name, pack), row);
    if (type === 'T3') {
      if (!meshPacks.has(name)) meshPacks.set(name, new Set());
      meshPacks.get(name).add(pack);
    }
  }

  const textKey = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const searchable = new Map(characters.map(character => [character, textKey(character.flat(Infinity).join(' '))]));
  let category = '';
  for (const name of ['', ...new Set(characters.map(character => character[2]))]) {
    const button = element('button', name || 'Todos');
    button.type = 'button';
    button.dataset.category = name;
    button.onclick = () => { category = name; render(); };
    filters.append(button);
  }

  function assetUrl(pack, target = '', record = '') {
    const params = new URLSearchParams();
    if (target) params.set('q', target);
    if (record) {
      params.set('type', record === 'T3' ? 'Models' : 'Textures');
      params.set('record', record);
    }
    params.set('pack', pack);
    return `index.html#${params}`;
  }

  function portrait(file, alt) {
    const image = element('img');
    image.src = `personajes/${file}.webp`;
    image.alt = alt;
    image.width = 500;
    image.height = 560;
    image.decoding = 'async';
    return image;
  }

  function assetRow(pack, record, target, part) {
    const row = element('li');
    const asset = records.get(key(record, target, pack));
    row.append(element('span', part, 'character-part'));
    if (asset) {
      const targetLink = link('', assetUrl(pack, asset[1], record));
      targetLink.append(element('code', asset[1]));
      row.append(targetLink, element('code', `0x${asset[2]}`, 'character-hash'));
    } else {
      row.append(element('code', target), element('small', 'Sin ficha en este pack'));
    }
    return row;
  }

  function renderDetail(character, variant) {
    const [id, name, group, variants] = character;
    const [variantId, label, file, mesh, pack, context, textures] = variant;
    const intro = element('div', null, 'character-intro');
    const figure = element('figure');
    const full = link('', `personajes/${file}.webp`);
    full.append(portrait(file, `Modelo de ${variant === variants[0] ? name : `${name} · ${label}`} en el visor de USMProject`));
    figure.append(full);
    const title = element('div', null, 'character-title');
    title.append(element('p', group, 'character-group'), element('h2', name));
    if (variants.length > 1) {
      const variantsNav = element('nav', null, 'character-variants');
      variantsNav.setAttribute('aria-label', 'Variantes del personaje');
      for (const item of variants) {
        const variantLink = link(item[1], `#${id}/${item[0]}`);
        variantLink.dataset.variant = item[0];
        if (item[0] === variantId) variantLink.setAttribute('aria-current', 'true');
        variantsNav.append(variantLink);
      }
      title.append(variantsNav);
    }
    const info = element('dl', null, 'character-source');
    const packValue = element('dd');
    packValue.append(link(`${pack}.PCPACK`, assetUrl(pack)));
    info.append(element('dt', 'Dónde se usa'), element('dd', context), element('dt', 'Pack de referencia'), packValue);
    title.append(info);
    intro.append(figure, title);

    const references = element('div', null, 'character-resources');
    const geometry = element('ul', null, 'character-assets');
    geometry.append(assetRow(pack, 'T3', mesh, 'Malla principal'));
    const maps = element('ul', null, 'character-assets');
    for (const [part, target] of textures) maps.append(assetRow(pack, 'T1', target, part));
    references.append(element('h3', 'Modelo'), geometry, element('h3', 'Texturas por parte o uso'), maps);
    const otherPacks = [...(meshPacks.get(mesh) || [])].filter(source => source !== pack);
    if (otherPacks.length) {
      const more = element('details', null, 'character-packs');
      const packList = element('ul');
      for (const source of otherPacks) {
        const row = element('li');
        row.append(link(source, assetUrl(source, mesh, 'T3')));
        if (source.startsWith('CH_VWR_')) row.append(' · Galería');
        packList.append(row);
      }
      more.append(element('summary', `Mismo nombre de malla en otros packs (${otherPacks.length})`), packList);
      references.append(more);
    }
    detail.replaceChildren(intro, references);
    return detail.querySelector(`[data-variant="${variantId}"]`);
  }

  function render(fromLink = false) {
    const [wanted, variantId] = location.hash.slice(1).split('/');
    const requested = characters.find(character => character[0] === wanted);
    let words = textKey(search.value).split(' ').filter(Boolean);
    const matchesQuery = character => words.every(word => searchable.get(character).includes(word));
    if (fromLink && requested) {
      if (category && requested[2] !== category) category = '';
      if (!matchesQuery(requested)) { search.value = ''; words = []; }
    }
    const matches = characters.filter(character => (!category || character[2] === category) && matchesQuery(character));
    const current = matches.includes(requested) ? requested : matches[0];
    const variant = current && (current[3].find(item => item[0] === variantId && requested === current) || current[3][0]);
    const selectedVariant = document.activeElement.dataset.variant;
    const selectedName = document.activeElement.dataset.character;
    const scroll = list.scrollTop;
    let restoreFocus;
    for (const button of filters.children) button.setAttribute('aria-pressed', String(button.dataset.category === category));
    count.textContent = `${matches.length} ${matches.length === 1 ? 'personaje' : 'personajes'}`;
    list.replaceChildren();
    for (const character of matches) {
      const [id, name, group, variants] = character;
      const row = element('li');
      const choice = link('', `#${id}`, 'character-choice');
      choice.dataset.character = id;
      if (character === current) choice.setAttribute('aria-current', 'true');
      const preview = portrait(variants[0][2], '');
      preview.loading = 'lazy';
      const text = element('span');
      text.append(element('b', name), element('small', group));
      choice.append(preview, text);
      choice.addEventListener('click', () => {
        if (matchMedia('(max-width:760px)').matches) requestAnimationFrame(() => detail.focus());
      });
      row.append(choice);
      list.append(row);
      if (selectedName === id) restoreFocus = choice;
    }
    if (fromLink) list.scrollTop = scroll;
    if (current) {
      const currentVariantLink = renderDetail(current, variant);
      if (selectedVariant) restoreFocus = currentVariantLink;
    } else {
      detail.replaceChildren(element('p', 'No hay coincidencias. Probá con un nombre más corto o elegí otra categoría.', 'empty'));
    }
    if (restoreFocus) restoreFocus.focus({preventScroll: true});
  }

  search.addEventListener('input', () => render());
  window.addEventListener('hashchange', () => render(true));
  document.querySelector('.character-tools').hidden = false;
  document.querySelector('.character-layout').hidden = false;
  render(true);
})();
