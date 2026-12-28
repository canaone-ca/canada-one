import { displayTitle } from '../format.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  filterListings,
  validate,
  toggleFavorite,
  readStore,
} from '../model.js';
import { strings } from '../strings.js';
const load = (n) =>
  JSON.parse(readFileSync(new URL('../data/' + n + '.json', import.meta.url)));
const cats = load('categories'),
  rows = load('listings');
test('36 fictional records cover every schema and both languages', () => {
  assert.equal(rows.length, 36);
  for (const x of rows) {
    const c = cats.find((c) => c.id === x.category);
    for (const l of ['ru', 'en']) {
      assert.equal(
        validate(
          {
            title: x.title[l],
            city: x.city,
            price: x.price,
            description: x.description[l].join('\n'),
            attributes: x.attributes,
          },
          c,
        ).length,
        0,
      );
      assert.ok(x.bullets[l].length);
    }
  }
});
test('category characteristics combine with city and price filters', () => {
  for (const c of cats) {
    const x = rows.find((x) => x.category === c.id);
    const f = {
      category: c.id,
      city: x.city,
      min: x.price,
      max: x.price,
      attributes: x.attributes,
    };
    assert.deepEqual(filterListings(rows, f), [x]);
    assert.equal(
      filterListings(rows, {
        ...f,
        attributes: { [c.fields[0].id]: 'impossible' },
      }).length,
      0,
    );
  }
});
test('numeric and select characteristic filters', () => {
  assert.equal(
    filterListings(rows, {
      category: 'auto',
      attributes: { year: 2015, transmission: 'auto' },
    }).length,
    1,
  );
  assert.equal(
    filterListings(rows, { category: 'housing', attributes: { rooms: 2 } })
      .length,
    2,
  );
  assert.equal(
    filterListings(rows, {
      category: 'electronics',
      attributes: { resolution: 'uhd' },
    }).length,
    2,
  );
});
test('sorting low, high, newest', () => {
  for (const sort of ['low', 'high', 'newest']) {
    const a = filterListings(rows, { sort });
    for (let i = 1; i < a.length; i++)
      assert.ok(
        sort === 'low'
          ? a[i - 1].price <= a[i].price
          : sort === 'high'
            ? a[i - 1].price >= a[i].price
            : a[i - 1].date >= a[i].date,
      );
  }
});
test('favorites toggle without duplicates, malformed storage safe', () => {
  assert.deepEqual(toggleFavorite(['a'], 'a'), []);
  assert.deepEqual(toggleFavorite(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(readStore({ getItem: () => '{broken' }, 'x', []), []);
  assert.deepEqual(readStore({ getItem: () => '{"a":1}' }, 'x', []), []);
});
test('schema validation rejects missing, out of range, unknown options', () => {
  for (const c of cats) {
    assert.ok(validate({}, c).length >= 4);
    const x = rows.find((x) => x.category === c.id),
      base = {
        title: 'Test',
        city: 'Toronto',
        description: 'Test',
        price: 0,
        attributes: { ...x.attributes },
      };
    assert.deepEqual(validate(base, c), []);
    for (const f of c.fields) {
      assert.ok(
        validate(
          { ...base, attributes: { ...base.attributes, [f.id]: '' } },
          c,
        ).includes(f.id),
      );
      assert.ok(
        validate(
          {
            ...base,
            attributes: {
              ...base.attributes,
              [f.id]: f.type === 'number' ? -1 : 'invalid',
            },
          },
          c,
        ).includes(f.id),
      );
    }
    assert.ok(validate({ ...base, price: 'NaN' }, c).includes('price'));
  }
});
test('translations have equal complete keys and translated schemas', () => {
  assert.deepEqual(
    Object.keys(strings.ru).sort(),
    Object.keys(strings.en).sort(),
  );
  for (const l of ['ru', 'en']) {
    assert.ok(
      Object.values(strings[l]).every((v) => typeof v === 'string' && v.length),
    );
    for (const c of cats) {
      assert.ok(c.name[l]);
      for (const f of c.fields) {
        assert.ok(f.label[l]);
        for (const o of f.options || []) assert.ok(o.label[l]);
      }
    }
  }
});
import { cityLabel, numberLabel, dateLabel, priceLabel } from '../format.js';
test('Localized cities, numbers and dates', () => {
  for (const row of rows) {
    assert.notEqual(cityLabel(row.city, 'ru'), row.city);
    assert.equal(cityLabel(row.city, 'en'), row.city);
  }
  assert.equal(cityLabel('Toronto', 'ru'), 'Торонто');
  assert.equal(numberLabel(61000, 'ru').replace(/\s/g, ' '), '61 000');
  assert.equal(dateLabel('2026-12-15', 'ru'), '15 дек.');
});
test('prices follow the selected language and keep cents', () => {
  assert.equal(priceLabel({ price: 8500 }, 'en'), '$8,500');
  assert.equal(priceLabel({ price: 3.5 }, 'en'), '$3.50');
  assert.equal(priceLabel({ price: 3.5 }, 'ru'), '3,50 $');
});
test('rate units belong to the selected category only', () => {
  for (const category of ['auto', 'electronics', 'appliances'])
    assert.equal(priceLabel({ price: 50, category }, 'ru'), '50 $');
  for (const [category, ru, en] of [
    ['housing', 'мес.', 'month'],
    ['jobs', 'ч', 'hour'],
    ['services', 'сеанс', 'session'],
  ]) {
    assert.equal(priceLabel({ price: 50, category }, 'ru'), '50 $ / ' + ru);
    assert.equal(priceLabel({ price: 50, category }, 'en'), '$50 / ' + en);
  }
});
test('each sample has its own illustration, paragraphs, title and list', () => {
  assert.equal(
    new Set(
      rows.map((x) =>
        readFileSync(
          new URL('../art/' + x.id + '.svg', import.meta.url),
          'utf8',
        ),
      ),
    ).size,
    36,
  );
  for (const lang of ['ru', 'en']) {
    assert.equal(new Set(rows.map((x) => x.title[lang])).size, 36);
    assert.equal(new Set(rows.map((x) => x.bullets[lang].join(' '))).size, 36);
    const paragraphs = rows.flatMap((x) => x.description[lang]);
    assert.equal(new Set(paragraphs).size, paragraphs.length);
    for (const x of rows)
      assert.ok([2, 3].includes(x.description[lang].length));
  }
});
test('empty favorites explain the matching save action in each language', () => {
  for (const { emptyFavorites, empty, save } of Object.values(strings)) {
    assert.notEqual(emptyFavorites, empty);
    assert.ok(emptyFavorites.includes(save));
  }
});
test('soft hyphens affect only the rendered Russian title', () => {
  const title = rows.find((x) => x.id === 'demo-0-3').title.ru;
  const rendered = displayTitle(title, 'ru');
  assert.match(rendered, /шести\u00adступен\u00adчатой/);
  assert.equal(rendered.replaceAll('\u00ad', ''), title);
  assert.equal(displayTitle(title, 'en'), title);
});

import { searchSnapshot, newMatches, validSearch } from '../model.js';
test('saved filters count only unseen matching IDs until reopened', () => {
  const filters = {category:'car', city:'A', min:'2', max:'8', attributes:{year:'2020'}, sort:'low'};
  const row = {category:'car', city:'A', price:4, attributes:{year:2020}, id:'a'};
  const saved = searchSnapshot([row], filters, 'Cars');
  assert.ok(validSearch(saved));
  assert.ok(!validSearch({...saved, seen:null}));
  const rows = [row, {...row,id:'b'}, {...row,id:'c',city:'B'}, {...row,id:'d',price:9}];
  assert.equal(newMatches(rows, saved), 1);
  assert.equal(newMatches(rows, searchSnapshot(rows, filters, saved.name)), 0);
});
