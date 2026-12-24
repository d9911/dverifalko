const RESULT_VISIBLE_MS = 3000;

function fill(list, rows) {
  list.replaceChildren(
    ...rows.map(([name, value]) => {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = name;
      detail.textContent = value;
      row.append(term, detail);
      return row;
    }),
  );
}

/** The price by parts and the ways to take the order away. Nothing is sent by the page itself.
 * `makePdf` makes the file, `onTake` is called when the visitor downloads or sends the door. */
export function createOrder({ root, translate, makePdf, onTake }) {
  const status = root.querySelector('[data-order-status]');
  const telegram = root.querySelector('[data-telegram]');
  let text = '';
  let link = '';
  let timer;

  function say(key, isLasting = false) {
    status.textContent = translate(key);
    clearTimeout(timer);
    if (isLasting) return;
    timer = setTimeout(() => {
      status.textContent = '';
    }, RESULT_VISIBLE_MS);
  }

  function download(file) {
    const url = URL.createObjectURL(file);
    Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  async function withPdf(button, action) {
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

  async function share(file) {
    try {
      await navigator.share({ files: [file], title: translate('order_title') });
      status.textContent = '';
      onTake();
    } catch (error) {
      // The visitor closed the window: nothing to report.
      if (error.name === 'AbortError') status.textContent = '';
      else say('share_failed');
    }
  }

  async function copy(value, successKey) {
    let key = successKey;
    try {
      await navigator.clipboard.writeText(value);
    } catch (error) {
      console.error(error);
      key = 'copy_failed';
    }
    say(key);
  }

  const pdfButton = root.querySelector('[data-pdf]');
  const shareButton = root.querySelector('[data-share-pdf]');
  pdfButton.addEventListener('click', () =>
    withPdf(pdfButton, (file) => {
      download(file);
      say('pdf_done');
      onTake();
    }),
  );
  // Only some browsers can hand a file to Telegram and other apps.
  shareButton.hidden = !navigator.canShare?.({ files: [new File([''], 'door.pdf', { type: 'application/pdf' })] });
  shareButton.addEventListener('click', () => withPdf(shareButton, share));
  telegram.addEventListener('click', onTake);
  root.querySelector('[data-copy-order]').addEventListener('click', () => copy(`${text}\n\n${link}`, 'order_copied'));
  root.querySelector('[data-copy-link]').addEventListener('click', () => copy(link, 'link_copied'));
  root.querySelector('[data-print]').addEventListener('click', () => print());

  return {
    render(order) {
      link = order.link;
      text = [translate('order_title'), '', ...order.details.map(([name, value]) => `${name}: ${value}`)].join('\n');
      telegram.href = `https://t.me/share/url?${new URLSearchParams({ url: link, text }).toString().replaceAll('+', '%20')}`;
      fill(root.querySelector('[data-price-lines]'), order.lines);
      fill(root.querySelector('[data-order-details]'), order.details);
      root.querySelector('[data-total]').textContent = order.total;
    },
  };
}
