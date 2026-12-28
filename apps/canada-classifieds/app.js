import {initialLanguage, applyLanguage} from './language.js';
import {
  cities,
  cityLabel,
  displayTitle,
  dateLabel,
  numberLabel,
  priceLabel,
  unitLabel,
} from './format.js';
import {
  filterListings, searchSnapshot, newMatches, validSearch,
  validate,
  toggleFavorite,
  readStore,
} from './model.js';
import { strings } from './strings.js';
const $ = (s) => document.querySelector(s),
  app = $('#app');
let storage;
try {
  storage = window.localStorage;
} catch {
  storage = {
    getItem: () => null,
    setItem: () => {
      throw Error('Storage unavailable');
    },
  };
}
let lang = initialLanguage('ru');
try {
  lang = initialLanguage(storage.getItem('classifieds-language') === 'en' ? 'en' : 'ru');
} catch {}
let cats = [],
  rows = [],
  draft = null,
  preview = null,
  filters = {
    category: '',
    city: '',
    min: '',
    max: '',
    sort: 'newest',
    attributes: {},
  };
let favorites = readStore(storage, 'classifieds-favorites', []).filter(
  (x) => typeof x === 'string',
);
let local = readStore(storage, 'classifieds-listings', []);
const t = (k) => strings[lang][k],
  tr = (v) => (typeof v === 'string' ? v : (v?.[lang] ?? '')),
  esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    );
const category = (id) => cats.find((c) => c.id === id),
  all = () => [...local, ...rows];
const city = (v) => cityLabel(v, lang);
const formatted = (f, v) => (f.id === 'year' ? v : numberLabel(v, lang));
const artFor = (x) =>
  'art/' +
  encodeURIComponent(
    x.own
      ? rows.find((r) => r.category === x.category)?.id || x.category
      : x.id,
  ) +
  '.svg';
const icons = {
  home: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1',
  favorites: 'M12 21 3.8 13C-2 7 6 0 12 6 18 0 26 7 20.2 13Z',
  post: 'M12 5v14M5 12h14 M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0',
};
const icon = (k) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
function toast(s) {
  $('#toast').textContent = s;
  $('#toast').classList.add('visible');
  setTimeout(() => $('#toast').classList.remove('visible'), 6500);
}
function store(key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    toast(t('storage'));
    return false;
  }
}
function favorite(id) {
  const next = toggleFavorite(favorites, id);
  if (store('classifieds-favorites', next)) favorites = next;
}
function showConnection() {
  const status = $('#offline');
  status.hidden = navigator.onLine;
  status.textContent = lang === 'ru' ? 'Офлайн' : 'Offline';
}
window.addEventListener('online', showConnection);
window.addEventListener('offline', showConnection);
function shell() {
  showConnection();
  applyLanguage(lang);
  $('#demo-label').textContent = t('demo');
  $('#app-title').textContent = t('appTitle');
  document.title = t('appTitle') + ' · Canada One';
  for (const id of ['ru', 'en'])
    $('#' + id).setAttribute('aria-pressed', String(lang === id));
  $('#languages').setAttribute(
    'aria-label',
    lang === 'ru' ? 'Язык' : 'Language',
  );
  $('#nav').setAttribute('aria-label', t('appTitle'));
  $('#notice').textContent = t('demo') + ' · ' + t('local');
  const route = location.hash.slice(1).split('/')[0] || 'home';
  $('#nav').innerHTML = ['home', 'list', 'favorites', 'post']
    .map(
      (k) =>
        `<a href="#${k}" ${(route === 'detail' ? 'list' : route) === k ? 'aria-current="page"' : ''}>${icon(k)}<span>${t(k)}</span>${k === 'favorites' ? ` <span>${favorites.length}</span>` : ''}</a>`,
    )
    .join('');
}
function card(x) {
  return `<article class="card"><a class="picture" href="#detail/${esc(x.id)}"><img src="${artFor(x)}" alt="${esc(tr(category(x.category).name))}" loading="lazy"></a><div class="cardbody"><div class="meta">${esc(city(x.city))} · ${dateLabel(x.date, lang)}</div><h3><a href="#detail/${esc(x.id)}">${esc(displayTitle(tr(x.title), lang))}</a></h3><strong class="price">${priceLabel(x, lang).replace(/ (\/ .+)$/, ' <small>$1</small>')}</strong>${x.own ? `<p class="badge">${t('own')}</p>` : ''}<button class="save" data-save="${esc(x.id)}" aria-pressed="${favorites.includes(x.id)}">${favorites.includes(x.id) ? '♥ ' + t('unsave') : '♡ ' + t('save')}</button></div></article>`;
}
function render() {
  shell();
  const [route, id] = location.hash.slice(1).split('/');
  if (route !== 'post') {
    preview = null;
  }
  if (!route || route === 'home') {
    app.innerHTML = `<section class="hero"><div><p class="eyebrow">${t('eyebrow')}</p><h1>${t('heading')}</h1><p>${t('intro')}</p><a class="primary" href="#list">${t('explore')} ↗</a></div><img src="${artFor({ own: true, category: 'housing' })}" alt="" class="heroart"></section><section><h2>${t('choose')}</h2><div class="categories">${cats.map((c) => `<a href="#list/${c.id}" class="category"><img src="${artFor({ own: true, category: c.id })}" alt=""><div><h3>${esc(tr(c.name))}</h3><span>${all().filter((x) => x.category === c.id).length} ${t('count')} ↗</span></div></a>`).join('')}</div></section>`;
  } else if (route === 'list') {
    if (id && category(id) && filters.category !== id)
      filters = { ...filters, category: id, attributes: {} };
    renderList();
  } else if (route === 'favorites') {
    app.innerHTML = `<h1>${t('favorites')}</h1><div class="grid">${
      all()
        .filter((x) => favorites.includes(x.id))
        .map(card)
        .join('') || `<p class="empty">${t('emptyFavorites')}</p>`
    }</div>`;
  } else if (route === 'detail') {
    const x = all().find((x) => x.id === id);
    app.innerHTML = x
      ? detail(x)
      : `<h1>${t('notfound')}</h1><a href="#list">${t('back')}</a>`;
  } else if (route === 'post') renderForm();
  else {
    location.hash = 'home';
  }
}
function select(name, label, options, value) {
  return `<label>${label}<select name="${name}">${options.map(([v, l]) => `<option value="${esc(v)}" ${String(value) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
}
const searchKey = 'classifieds-searches';
function savedSearches() {
  const saved = readStore(storage, searchKey, []).filter(validSearch);
  const panel = $('#searches');
  panel.innerHTML = saved.length ? `<h3>${t('savedSearches')}</h3>
    <small>${t('hint')}</small>${saved.map((item, index) => `
      <div class="search-row">
        <button type="button" data-open="${index}">${esc(item.name)}
          <strong>${t('newHits')} · ${newMatches(all(), item)}</strong>
        </button>
        <button type="button" data-remove="${index}" aria-label="${t('removeSearch')} · ${esc(item.name)}">×</button>
      </div>`).join('')}` : '';
  panel.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-remove')) {
      saved.splice(Number(button.dataset.remove), 1);
      if (store(searchKey, saved)) savedSearches();
      return;
    }
    const index = Number(button.dataset.open);
    const item = saved[index];
    filters = item.filters;
    saved[index] = searchSnapshot(all(), filters, item.name);
    store(searchKey, saved);
    history.replaceState(null, '', '#list');
    renderList();
    $('#result-count').focus();
  };
  $('#filters').onsubmit = event => {
    event.preventDefault();
    const field = $('#search-name');
    const name = field.value.trim();
    if (!name || saved.some(item => item.name === name)) {
      field.setCustomValidity(t('duplicate'));
      field.reportValidity();
      return;
    }
    const next = [...saved, searchSnapshot(all(), filters, name)];
    if (store(searchKey, next)) {
      field.value = '';
      savedSearches();
      $('#searches .search-row:last-child button').focus();
    }
  };
  $('#search-name').oninput = event => event.target.setCustomValidity('');
}
function renderList() {
  const c = category(filters.category);
  app.innerHTML = `<h1>${t('list')}</h1><div class="listing-layout"><form id="filters" class="panel">${select('category', t('category'), [['', t('all')], ...cats.map((c) => [c.id, tr(c.name)])], filters.category)}${select('city', t('city'), [['', t('all')], ...[...new Set(all().map((x) => x.city))].sort((a, b) => city(a).localeCompare(city(b), lang)).map((v) => [v, city(v)])], filters.city)}<div class="pair"><label>${t('min')}<input name="min" type="number" min="0" value="${esc(filters.min)}"></label><label>${t('max')}<input name="max" type="number" min="0" value="${esc(filters.max)}"></label></div>${(
    c?.fields || []
  )
    .map((f) =>
      select(
        'attr-' + f.id,
        tr(f.label),
        [
          ['', t('all')],
          ...(f.type === 'select'
            ? f.options.map((o) => [o.value, tr(o.label)])
            : [
                ...new Set(
                  all()
                    .filter((x) => x.category === c.id)
                    .map((x) => x.attributes[f.id]),
                ),
              ]
                .sort((a, b) => a - b)
                .map((v) => [v, formatted(f, v)])),
        ],
        filters.attributes[f.id],
      ),
    )
    .join('')}${select(
    'sort',
    t('sort'),
    [
      ['newest', t('newest')],
      ['low', t('low')],
      ['high', t('high')],
    ],
    filters.sort,
  )}<button type="reset">${t('reset')}</button>
    <div class="search-box">
      <label>${t('searchName')}<input id="search-name" required maxlength="60"></label>
      <button class="primary" type="submit">${t('saveSearch')}</button>
      <div id="searches"></div>
    </div></form><section><p tabindex="-1" id="result-count" role="status"></p><div id="results" class="grid"></div></section></div>`;
  updateResults();
  savedSearches();
  $('#filters').onchange = (e) => {
    if (!e.target.name) return;
    const data = new FormData(e.currentTarget);
    const changed = filters.category !== data.get('category');
    filters = Object.fromEntries(
      ['category', 'city', 'min', 'max', 'sort'].map((k) => [k, data.get(k)]),
    );
    filters.attributes = changed
      ? {}
      : Object.fromEntries(
          [...data]
            .filter(([k]) => k.startsWith('attr-'))
            .map(([k, v]) => [k.slice(5), v]),
        );
    if (changed) {
      history.replaceState(null, '', '#list');
      renderList();
    } else updateResults();
  };
  $('#filters').oninput = e => {
    if (e.target.type === 'number') {
      filters = { ...filters, [e.target.name]: e.target.value };
      updateResults();
    }
  };
  $('#filters').onreset = (e) => {
    e.preventDefault();
    filters = {
      category: '',
      city: '',
      min: '',
      max: '',
      sort: 'newest',
      attributes: {},
    };
    history.replaceState(null, '', '#list');
    renderList();
  };
}
function updateResults() {
  const results = filterListings(all(), filters);
  $('#result-count').textContent = t('results') + ': ' + results.length;
  $('#results').innerHTML =
    results.map(card).join('') || `<p class="empty">${t('empty')}</p>`;
}
function detail(x, isPreview = false) {
  const c = category(x.category);
  return `<a class="back" href="#list">← ${t('back')}</a><section class="detail"><img class="detailart" src="${artFor(x)}" alt="${esc(tr(c.name))}"><div><p class="eyebrow">${esc(tr(c.name))} · ${esc(city(x.city))} · ${dateLabel(x.date, lang)}</p><h1>${esc(displayTitle(tr(x.title), lang))}</h1><p class="price">${priceLabel(x, lang)}</p>${x.own ? `<p class="badge">${t('own')}</p>` : ''}${!isPreview ? `<div class="actions"><button class="primary" id="write">${t('write')}</button><button data-save="${esc(x.id)}" aria-pressed="${favorites.includes(x.id)}">${favorites.includes(x.id) ? t('unsave') : t('save')}</button></div>` : ''}</div></section><div class="details-text"><section><h2>${t('description')}</h2>${x.own ? '' : `<p class="muted">${t('fiction')}</p>`}${x.description[lang].map((p) => `<p>${esc(p)}</p>`).join('')}<ul>${x.bullets[lang].map((p) => `<li>${esc(p)}</li>`).join('')}</ul></section><section><h2>${t('specs')}</h2><table><tbody>${c.fields.map((f) => `<tr><th scope="row">${esc(tr(f.label))}</th><td>${esc(f.type === 'select' ? tr(f.options.find((o) => o.value === x.attributes[f.id])?.label) : formatted(f, x.attributes[f.id]))}</td></tr>`).join('')}</tbody></table></section></div>`;
}
function getDraft() {
  const f = $('#postform');
  if (!f) return draft;
  const d = Object.fromEntries(new FormData(f));
  return {
    ...d,
    attributes: Object.fromEntries(
      category(d.category).fields.map((f) => [f.id, d['attr-' + f.id] ?? '']),
    ),
  };
}
function renderForm() {
  if (preview) {
    app.innerHTML = `<h1>${t('preview')}</h1>${detail(preview, true)}<div class="actions"><button id="edit">${t('edit')}</button><button id="publish" class="primary">${t('publish')}</button></div>`;
    $('#edit').onclick = () => {
      preview = null;
      renderForm();
    };
    $('#publish').onclick = () => {
      const x = {
        ...preview,
        id: 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2),
        own: true,
      };
      if (store('classifieds-listings', [x, ...local])) {
        local = [x, ...local];
        draft = null;
        preview = null;
        location.hash = 'detail/' + x.id;
      }
    };
    return;
  }
  draft ||= {
    category: cats[0].id,
    title: '',
    city: 'Toronto',
    price: '',
    description: '',
    attributes: {},
  };
  const c = category(draft.category);
  app.innerHTML = `<h1>${t('post')}</h1><p class="formintro">${t('formIntro')}</p><form id="postform" class="panel postform" novalidate><div id="errors" role="alert" tabindex="-1"></div>${select(
    'category',
    t('category'),
    cats.map((c) => [c.id, tr(c.name)]),
    c.id,
  )}<label>${t('title')}<input name="title" required maxlength="120" value="${esc(draft.title)}"></label>${select(
    'city',
    t('city'),
    Object.keys(cities).map((v) => [v, city(v)]),
    draft.city,
  )}<label>${t('price')}${unitLabel(c.id, lang)}<input name="price" type="number" required min="0" max="100000000" value="${esc(draft.price)}"></label><fieldset><legend>${t('specs')}</legend>${c.fields.map((f) => (f.type === 'select' ? select('attr-' + f.id, tr(f.label), [['', '—'], ...f.options.map((o) => [o.value, tr(o.label)])], draft.attributes[f.id]) : `<label>${esc(tr(f.label))}<input name="attr-${f.id}" type="number" required min="${f.min}" max="${f.max}" value="${esc(draft.attributes[f.id] ?? '')}"></label>`)).join('')}</fieldset><label>${t('description')}<textarea name="description" required maxlength="5000" rows="6">${esc(draft.description)}</textarea></label><button class="primary" type="submit">${t('preview')}</button></form>`;
  $('#postform').elements.category.onchange = () => {
    draft = getDraft();
    draft.attributes = {};
    renderForm();
  };
  $('#postform').onsubmit = (e) => {
    e.preventDefault();
    draft = getDraft();
    const errors = validate(draft, category(draft.category));
    $('#postform')
      .querySelectorAll('[aria-invalid]')
      .forEach((x) => x.removeAttribute('aria-invalid'));
    if (errors.length) {
      $('#errors').textContent =
        t('required') +
        ' ' +
        errors
          .map((k) => t(k) || tr(c.fields.find((f) => f.id === k)?.label) || k)
          .join(', ');
      for (const k of errors) {
        const input =
          $('#postform').elements[k] || $('#postform').elements['attr-' + k];
        input?.setAttribute('aria-invalid', 'true');
      }
      $('#errors').focus();
      return;
    }
    const paragraphs = draft.description
      .split(/\n+/)
      .map((x) => x.trim())
      .filter(Boolean);
    preview = {
      id: 'preview',
      category: draft.category,
      title: { ru: draft.title, en: draft.title },
      description: { ru: paragraphs, en: paragraphs },
      bullets: {
        ru: ['Локальное демо-объявление'],
        en: ['Local demo listing'],
      },
      city: draft.city,
      price: Number(draft.price),
      date: new Date().toISOString().slice(0, 10),
      attributes: draft.attributes,
      own: true,
    };
    renderForm();
  };
}
for (const id of ['ru', 'en'])
  $('#' + id).onclick = () => {
    if (lang === id) return;
    if ($('#postform')) draft = getDraft();
    lang = id;
    try {
      storage.setItem('classifieds-language', lang);
    } catch {}
    render();
  };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-save]');
  if (b) {
    const y = scrollY;
    favorite(b.dataset.save);
    render();
    scrollTo(0, y);
  }
  if (e.target.closest('#write')) toast(t('message'));
});
window.addEventListener('hashchange', () => {
  if ($('#postform')) draft = getDraft();
  render();
  scrollTo(0, 0);
});
app.textContent = t('loading');
try {
  const responses = await Promise.all(
    ['categories', 'listings'].map((x) =>
      fetch('data/' + x + '.json').then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      }),
    ),
  );
  [cats, rows] = responses;
  local = local.filter(
    (x) =>
      x &&
      typeof x === 'object' &&
      x.own &&
      typeof x.id === 'string' &&
      category(x.category) &&
      !validate(
        {
          title: tr(x.title),
          city: x.city,
          price: x.price,
          description: tr(x.description)?.join?.('\n') || '',
          attributes: x.attributes,
        },
        category(x.category),
      ).length &&
      Array.isArray(x.description?.ru) &&
      Array.isArray(x.description?.en) &&
      Array.isArray(x.bullets?.ru) &&
      Array.isArray(x.bullets?.en),
  );
  render();
  if ('serviceWorker' in navigator)
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => navigator.serviceWorker.ready)
      .catch(() => {});
} catch {
  app.textContent = t('loadError');
}
