// Features do not import each other; the files of this folder are the only place where they meet.
import { createForm } from '../features/configurator/ui/form.js';
import { createDesignPrompt } from '../features/design-prompt/design-prompt.js';
import { RESIDENTS } from '../features/door-scene/residents.js';
import { createScene } from '../features/door-scene/scene.js';
import { createLanguage } from '../features/language/language.js';
import { createMode } from '../features/mode/mode.js';
import { createStats } from '../features/stats/stats.js';
import { createTheme } from '../features/theme/theme.js';
import { createCalculatorMode, isEstimate } from './calculator-mode.js';
import { createGameMode } from './game-mode.js';

const find = (selector) => document.querySelector(selector);
const language = createLanguage({ root: find('#language'), labelledby: 'language-caption', onChange: renderAll });
createTheme({ input: find('#theme') });

const form = createForm({ root: find('#door-form'), onChange: (change) => active().change(change) });
const scene = createScene({ root: find('.scene'), onKnock: () => active().knock() });
const getMode = (hash) => (isEstimate(hash) ? 'calculator' : hash.length > 1 ? 'game' : undefined);

const stats = createStats({
  root: find('.stats'),
  names: Object.keys(RESIDENTS),
  translate: language.translate,
  onReset: () => modes.game.forgetGuests(),
});

/** The site saved as one file has no address of its own, so its links lead to the published site. */
const address = location.protocol === 'file:' ? find('link[rel="canonical"]').href : `${location.origin}${location.pathname}`;

/** Every state of the page is kept in its address and, when it belongs to the visitor, in the browser. */
const shared = {
  form,
  scene,
  language,
  stats,
  showPrice: (text) => {
    find('[data-price]').textContent = text;
  },
  setHash: (hash) => history.replaceState(null, '', `#${hash}`),
  getLink: (hash) => `${address}#${hash}`,
};
const modes = { game: createGameMode(shared), calculator: createCalculatorMode(shared) };
const mode = createMode({
  root: find('#mode'),
  initial: getMode(location.hash),
  onChange() {
    scene.close();
    active().enter();
  },
});

function renderAll() {
  active().render();
  stats.render();
}

function active() {
  return modes[mode.get()];
}

addEventListener('hashchange', () => {
  mode.set(getMode(location.hash) ?? mode.get());
  scene.close();
  active().open(location.hash);
});

createDesignPrompt({ translate: language.translate });
for (const node of document.querySelectorAll('[data-current-year]')) {
  node.dateTime = node.textContent = new Date().getFullYear();
}
active().open(location.hash);
stats.render();
