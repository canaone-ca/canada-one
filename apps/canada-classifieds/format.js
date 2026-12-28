export const cities = {
  Toronto: 'Торонто',
  Vancouver: 'Ванкувер',
  Calgary: 'Калгари',
  Ottawa: 'Оттава',
  Montreal: 'Монреаль',
  Edmonton: 'Эдмонтон',
};
export const cityLabel = (city, lang) =>
  lang === 'ru' && Object.hasOwn(cities, city) ? cities[city] : city;
export const numberLabel = (value, lang) =>
  Number(value).toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-CA', {
    maximumFractionDigits: 2,
  });
export function dateLabel(iso, lang) {
  const date = new Date(iso + 'T12:00:00Z');
  if (!Number.isFinite(date.getTime())) return '';
  return date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-CA', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}
export function unitLabel(category, lang) {
  const units = {
    housing: ['мес.', 'month'],
    jobs: ['ч', 'hour'],
    services: ['сеанс', 'session'],
  };
  return Object.hasOwn(units, category)
    ? ' / ' + units[category][lang === 'ru' ? 0 : 1]
    : '';
}
export function priceLabel(row, lang) {
  const amount = Number(row.price);
  const price = amount.toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-CA', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return (lang === 'ru' ? price + ' $' : '$' + price) + unitLabel(row.category, lang);
}

// Supply break points for browsers without a Russian hyphenation dictionary.
export function displayTitle(title, lang) {
  return lang === 'ru'
    ? title.replaceAll('шестиступенчатой', 'шести\u00adступен\u00adчатой')
    : title;
}
