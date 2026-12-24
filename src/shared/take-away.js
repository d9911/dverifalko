const RESULT_VISIBLE_MS = 3000;

/** Copying, downloading and sharing with a short message about the result. */
export function createTakeAway({ status, translate }) {
  let timer;

  function say(key, isLasting = false) {
    status.textContent = key ? translate(key) : '';
    clearTimeout(timer);
    if (key && !isLasting) timer = setTimeout(() => say(''), RESULT_VISIBLE_MS);
  }

  async function copy(text, successKey) {
    let key = successKey;
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error(error);
      key = 'copy_failed';
    }
    say(key);
  }

  function download(file) {
    const url = URL.createObjectURL(file);
    Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  /** Returns true when the file has been handed over. */
  async function share(file) {
    try {
      await navigator.share({ files: [file], title: translate('order_title') });
      say('');
      return true;
    } catch (error) {
      // The visitor closed the window: nothing to report.
      say(error.name === 'AbortError' ? '' : 'share_failed');
      return false;
    }
  }

  /** Two buttons for one PDF. `onTake` is called when the visitor downloads or sends it. */
  function connectPdf({ downloadButton, shareButton, makePdf, onTake = () => {} }) {
    async function run(button, action) {
      button.disabled = true;
      say('pdf_busy', true);
      let file;
      try {
        file = await makePdf();
      } catch (error) {
        console.error(error);
        say('pdf_failed');
      }
      if (file) await action(file);
      button.disabled = false;
    }
    downloadButton.addEventListener('click', () =>
      run(downloadButton, (file) => {
        download(file);
        say('pdf_done');
        onTake();
      }),
    );
    // Only some browsers can hand a file to Telegram and other apps.
    shareButton.hidden = !navigator.canShare?.({ files: [new File([''], 'door.pdf', { type: 'application/pdf' })] });
    shareButton.addEventListener('click', () => run(shareButton, async (file) => (await share(file)) && onTake()));
  }

  return { say, copy, download, connectPdf };
}
