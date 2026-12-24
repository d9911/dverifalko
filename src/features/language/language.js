import { storage } from '../../shared/storage.js';
import en from './locales/en.js';
import es from './locales/es.js';
import ru from './locales/ru.js';

const LOCALES = { ru, en, es };
const KEY = 'doors.language';

export function createLanguage({ select, onChange }) {
  const known = (code) => (Object.hasOwn(LOCALES, code ?? '') ? code : undefined);
  const fromBrowser = navigator.languages.map((tag) => known(tag.split('-')[0])).find(Boolean);
  const listeners = [];
  let code = known(storage.get(KEY)) ?? fromBrowser ?? 'en';

  const translate = (key) => LOCALES[code][key] ?? LOCALES.en[key] ?? key;
  const formatPrice = (value) => new Intl.NumberFormat(code, { style: 'currency', currency: 'RUB', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0, useGrouping: 'always' }).format(value);

  function apply() {
    document.documentElement.lang = code;
    document.title = translate('page_title');
    select.value = code;
    for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = translate(node.dataset.i18n);
    for (const node of document.querySelectorAll('[data-i18n-label]')) node.setAttribute('aria-label', translate(node.dataset.i18nLabel));
    listeners.forEach((listener) => listener());
  }

  select.addEventListener('change', () => {
    code = select.value;
    storage.set(KEY, code);
    apply();
    onChange();
  });
  apply();
  return { translate, formatPrice, subscribe: (listener) => listeners.push(listener) };
}
