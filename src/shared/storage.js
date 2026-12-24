/** Storage may be closed, for example inside a frame; the site then works without memory. */
export const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Nothing to do: the choice lives until the page is closed.
    }
  },
};
