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

/** The price by parts and the ways to take the order away. Nothing is sent by the page itself. */
export function createOrder({ root, translate }) {
  const status = root.querySelector('[data-order-status]');
  const telegram = root.querySelector('[data-telegram]');
  let text = '';
  let link = '';
  let timer;

  async function copy(value, successKey) {
    let key = successKey;
    try {
      await navigator.clipboard.writeText(value);
    } catch (error) {
      console.error(error);
      key = 'copy_failed';
    }
    status.textContent = translate(key);
    clearTimeout(timer);
    timer = setTimeout(() => {
      status.textContent = '';
    }, RESULT_VISIBLE_MS);
  }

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
