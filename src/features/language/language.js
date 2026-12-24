import { storage } from '../../shared/storage.js';
import { createDropdown } from '../../shared/ui/dropdown.js';
import en from './locales/en.js';
import es from './locales/es.js';
import ru from './locales/ru.js';

const LOCALES = { ru, en, es };
const NAMES = [
  { value: 'ru', text: 'Русский' },
  { value: 'en', text: 'English' },
  { value: 'es', text: 'Español' },
];
const KEY = 'doors.language';

export function createLanguage({ root, labelledby, onChange }) {
  const known = (code) => (Object.hasOwn(LOCALES, code ?? '') ? code : undefined);
  const fromBrowser = navigator.languages.map((tag) => known(tag.split('-')[0])).find(Boolean);
  let code = known(storage.get(KEY)) ?? fromBrowser ?? 'en';

  /** `values` replace the names in braces, for example {count}. */
  const translate = (key, values = {}) => (LOCALES[code][key] ?? LOCALES.en[key] ?? key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  const formatPrice = (value) =>
    new Intl.NumberFormat(code, { style: 'currency', currency: 'RUB', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0, useGrouping: 'always' }).format(value);
  const formatNumber = (value) => new Intl.NumberFormat(code, { maximumFractionDigits: 2 }).format(value);

  const dropdown = createDropdown({
    root,
    labelledby,
    onChange(value) {
      code = value;
      storage.set(KEY, code);
      apply();
      onChange();
    },
  });

  function apply() {
    document.documentElement.lang = code;
    document.title = translate('page_title');
    dropdown.render(NAMES, code);
    for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = translate(node.dataset.i18n);
    for (const node of document.querySelectorAll('[data-i18n-label]')) node.setAttribute('aria-label', translate(node.dataset.i18nLabel));
  }

  apply();
  return { translate, formatPrice, formatNumber };
}
