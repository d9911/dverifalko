import { createTakeAway } from '../../shared/take-away.js';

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

/**
 * The price by parts and the ways to take the order away. Nothing is sent by the page itself.
 * `makePdf` makes the file, `onTake` is called when the visitor downloads or sends the door.
 */
export function createOrder({ root, translate, makePdf, onTake }) {
  const telegram = root.querySelector('[data-telegram]');
  const takeAway = createTakeAway({ status: root.querySelector('[data-order-status]'), translate });
  let text = '';
  let link = '';

  takeAway.connectPdf({ downloadButton: root.querySelector('[data-pdf]'), shareButton: root.querySelector('[data-share-pdf]'), makePdf, onTake });
  telegram.addEventListener('click', onTake);
  root.querySelector('[data-copy-order]').addEventListener('click', () => takeAway.copy(`${text}\n\n${link}`, 'order_copied'));
  root.querySelector('[data-copy-link]').addEventListener('click', () => takeAway.copy(link, 'link_copied'));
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
