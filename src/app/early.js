// Runs before the first paint, so a saved night does not start with a flash of the day. The rest is done by main.js.
(() => {
  const root = document.documentElement;
  let theme;
  let language;
  try {
    theme = localStorage.getItem('doors.theme');
    language = localStorage.getItem('doors.language');
  } catch {
    // Storage is closed: the system decides.
  }
  const isNight = theme === 'night' || (theme !== 'day' && matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = isNight ? 'night' : 'day';
  if (['ru', 'en', 'es'].includes(language)) root.lang = language;
})();
