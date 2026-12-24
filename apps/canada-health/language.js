// Shared by page startup and every language switch; no remote requests.
export function initialLanguage(fallback = 'ru') {
  const requested = new URLSearchParams(location.search).get('lang');
  return ['ru', 'en'].includes(requested) ? requested : fallback;
}
export function applyLanguage(language) {
  const lang = language === 'en' ? 'en' : 'ru';
  document.documentElement.lang = lang;
  const skip = document.querySelector('.skip');
  if (skip) skip.textContent = lang === 'ru' ? 'К содержимому' : 'Skip to content';
  for (const [selector, ru, en] of [['#languages', 'Язык', 'Language'], ['.languages', 'Язык', 'Language'], ['#nav', 'Разделы', 'Sections']]) {
    const element = document.querySelector(selector);
    if (element) element.setAttribute('aria-label', lang === 'ru' ? ru : en);
  }

  const manifest = document.querySelector('link[rel="manifest"]');
  const file = lang === 'ru' ? 'manifest.ru.webmanifest' : 'manifest.webmanifest';
  if (manifest && manifest.getAttribute('href') !== file) manifest.setAttribute('href', file);
  let description = document.querySelector('meta[name="description"]');
  if (!description) { description = document.createElement('meta'); description.name = 'description'; document.head.append(description); }
  description.content = {"ru": "Навигация по помощи и фразы для звонка. Без диагнозов.", "en": "Find care and phrases for a phone call. No diagnoses."}[lang];
}
