import { decodeEstimate, encodeEstimate } from '../features/calculator/domain/estimate-link.js';
import { makeTable } from '../features/calculator/domain/estimate-table.js';
import { DEFAULT_SPEC, MAIN_LEAF, MAX_ITEMS, calculateEstimate, normalizeOrder, normalizeSpec } from '../features/calculator/domain/estimate.js';
import { DEFAULT_PRICES, isExample, normalizePrices } from '../features/calculator/domain/prices.js';
import { createCalculator } from '../features/calculator/ui/calculator.js';
import { FILMS, PAINTS, normalizeDoor } from '../features/configurator/domain/door.js';
import { doorLook } from '../features/configurator/domain/door-link.js';
import { createPdfFile } from '../features/pdf/pdf.js';
import { storage } from '../shared/storage.js';
import { getLook, getToday } from './door-look.js';

const ESTIMATE_KEY = 'doors.estimate';
const SELECTED_KEY = 'doors.selected';
const CLIENT_KEY = 'doors.client';
const PICTURE_HEIGHT = 900;
const NEW_ESTIMATE = 'mode=calculator';

export const isEstimate = (hash) => Boolean(decodeEstimate(hash, doorLook));

/** Count real doors: sizes of the opening, own prices, works, discount and tax. */
export function createCalculatorMode({ form, scene, language, stats, showPrice, setHash, getLink }) {
  const { translate, formatPrice, formatNumber } = language;
  let estimate = decodeEstimate(storage.get(ESTIMATE_KEY) ?? NEW_ESTIMATE, doorLook) ?? decodeEstimate(NEW_ESTIMATE, doorLook);
  let selected = toIndex(storage.get(SELECTED_KEY));
  let client = storage.get(CLIENT_KEY) ?? '';
  /** An estimate opened from somebody's link lives in the address and does not replace the visitor's own one. */
  let isOwn = true;

  const calculator = createCalculator({
    root: document.querySelector('.workshop'),
    translate,
    actions: {
      select(index) {
        selected = index;
        saveSelected();
        render();
      },
      add() {
        if (estimate.items.length >= MAX_ITEMS) return;
        const items = [...estimate.items, { ...estimate.items[selected], quantity: 1 }];
        selected = items.length - 1;
        update({ items });
      },
      remove(index) {
        if (estimate.items.length === 1) return;
        const items = estimate.items.filter((_, position) => position !== index);
        if (index < selected || selected === items.length) selected -= 1;
        update({ items });
      },
      setSpec: (change) => changeItem((item) => ({ ...item, ...normalizeSpec({ ...item, ...change }) })),
      stepQuantity: (step) => changeItem((item) => ({ ...item, ...normalizeSpec({ ...item, quantity: item.quantity + step }) })),
      setOrder: (change) => update({ order: normalizeOrder({ ...estimate.order, ...change }) }),
      setPrice: (name, value) => update({ prices: normalizePrices({ ...estimate.prices, [name]: value }) }),
      resetPrices: () => update({ prices: { ...DEFAULT_PRICES } }),
      setClient(value) {
        client = value;
        storage.set(CLIENT_KEY, client);
      },
    },
    onTake: () => stats.add('files'),
    files: { makePdf, makeTable: makeTableFile, getText, getLink: getOwnLink },
  });

  const encode = () => encodeEstimate(estimate, doorLook);

  function getOwnLink() {
    return getLink(encode());
  }

  const changeItem = (edit) => update({ items: estimate.items.map((item, index) => (index === selected ? edit(item) : item)) });

  function update(next) {
    estimate = { ...estimate, ...next };
    if (isOwn) storage.set(ESTIMATE_KEY, encode());
    saveSelected();
    enter();
  }

  function toIndex(value) {
    return Math.min(estimate.items.length - 1, Math.max(0, Number.parseInt(value, 10) || 0));
  }

  function saveSelected() {
    if (isOwn) storage.set(SELECTED_KEY, String(selected));
  }

  function enter() {
    setHash(encode());
    render();
  }

  const getTitle = (index) => translate('calc_door', { number: index + 1 });
  const getSize = ({ width, height }) => `${width} × ${height} ${translate('unit_mm')}`;
  const getKind = (item) => `${translate(`type_${item.type}`)}, ${translate(`kind_${item.format}`)}`;
  /** The price list says “floor”, a line of the estimate says “16 floors”. */
  const getUnit = (unit, quantity) => translate(`${quantity !== 1 && (unit === 'floor' || unit === 'leaf') ? 'units' : 'unit'}_${unit}`);
  const getCount = (count) => `${count} ${translate('unit_piece')}`;

  function toLine({ name, quantity, rate, unit, sum, side }) {
    return {
      name: `${translate(`price_${name}`)}${side ? `, ${translate(side).toLowerCase()}` : ''}`,
      note: unit === 'order' || (unit === 'piece' && quantity === 1) ? '' : `${formatNumber(quantity)} ${getUnit(unit, quantity)} × ${formatPrice(rate)}`,
      value: formatPrice(sum),
    };
  }

  function getTotals(result) {
    const { discount, vat } = estimate.order;
    return [
      { name: translate('calc_doors_sum', { count: result.count }), value: formatPrice(result.doorsSum) },
      ...result.works.map(toLine),
      ...(discount ? [{ name: translate('calc_discount_line', { value: discount }), value: formatPrice(-result.discount) }] : []),
      ...(vat ? [{ name: translate('calc_vat_line', { value: vat }), value: formatPrice(result.vat) }] : []),
    ];
  }

  function drawDoor(index, result) {
    const item = estimate.items[index];
    const { block } = result.doors[index];
    const door = {
      ...item,
      width: block.width / 10,
      height: block.height / 10,
      mainLeaf: MAIN_LEAF[item.format],
      sizes: { width: String(block.width), height: String(block.height) },
    };
    scene.render(door, getLook(item, translate));
  }

  function render() {
    const result = calculateEstimate(estimate);
    const item = estimate.items[selected];
    const { block, area, lines, each } = result.doors[selected];
    form.render(item, { translate, formatPrice, getPrice: (name) => estimate.prices[name] ?? 0 });
    drawDoor(selected, result);
    showPrice(formatPrice(result.sum));
    calculator.render(
      { ...estimate, selected, client },
      {
        doors: estimate.items.map((door, index) => ({
          film: FILMS[door.film],
          paint: PAINTS[door.paint],
          title: `${getTitle(index)}${door.quantity > 1 ? `, ${getCount(door.quantity)}` : ''}`,
          size: `${getKind(door)}, ${getSize(result.doors[index].block)}`,
          price: formatPrice(result.doors[index].sum),
        })),
        block: translate('calc_block', { size: getSize(block), area: formatNumber(area) }),
        doorLines: [...lines.map(toLine), { name: translate('calc_each'), value: formatPrice(each), isStrong: true }],
        totals: getTotals(result),
        sum: formatPrice(result.sum),
        workPrice: (name) => formatPrice(estimate.prices[name]),
        isExample: isExample(estimate.prices),
      },
    );
  }

  function describe(item, block) {
    const extras = item.extras.map((name) => translate(`extra_${name}`)).join(', ') || translate('no_extras');
    return [
      [translate('calc_type'), getKind(item)],
      ...(item.measured === 'opening' ? [[translate('measured_opening'), getSize(item)]] : []),
      [translate('measured_block'), getSize(block)],
      [translate('calc_wall'), String(item.wall)],
      [translate('outside'), translate(`finish_${item.outside}`)],
      [translate('inside'), translate(`finish_${item.inside}`)],
      [translate('film'), `${translate(`film_${item.film}`)}, ${translate(`model_${item.model}`).toLowerCase()}`],
      [translate('paint'), translate(`paint_${item.paint}`)],
      [translate('handle'), translate(`handle_${item.handle}`)],
      [translate('opening'), translate(`opening_${item.opening}`)],
      [translate('extras'), extras],
    ];
  }

  async function makePdf() {
    const result = calculateEstimate(estimate);
    const { items, prices } = estimate;
    const common = { name: translate('site_title'), date: getToday() };
    const summary = {
      ...common,
      title: translate('estimate_title'),
      rows: [
        ...(client ? [[translate('calc_client'), client]] : []),
        ...items.map((item, index) => [`${index + 1}. ${getKind(item)}, ${getSize(result.doors[index].block)}, ${getCount(item.quantity)}`, formatPrice(result.doors[index].sum)]),
        ...getTotals(result).map(({ name, note, value }) => [note ? `${name} (${note})` : name, value]),
      ],
      total: [translate('total'), formatPrice(result.sum)],
      ...(prices.dealer ? { dealer: [translate('dealer'), formatPrice(result.dealer)] } : {}),
      ...(isExample(prices) ? { note: translate('calc_example') } : {}),
      link: { text: translate('estimate_link'), url: getOwnLink() },
    };
    const sheets = items.map((item, index) => {
      const { block, lines, each } = result.doors[index];
      return {
        ...common,
        title: `${getTitle(index)}, ${getCount(item.quantity)}`,
        rows: [...describe(item, block), [translate('calc_price')], ...lines.map(toLine).map(({ name, note, value }) => [note ? `${name} (${note})` : name, value])],
        total: [translate('calc_each'), formatPrice(each)],
      };
    });
    // All doors are drawn in one go, before the browser shows anything; the last picture returns the chosen door.
    const snapshots = items.map((_, index) => {
      drawDoor(index, result);
      return scene.snapshot();
    });
    drawDoor(selected, result);
    scene.snapshot();
    for (const [index, snapshot] of snapshots.entries()) sheets[index].picture = await scene.paint(snapshot, PICTURE_HEIGHT);
    return createPdfFile({ title: summary.title, sheets: [summary, ...sheets], fileName: 'estimate.pdf' });
  }

  function makeTableFile() {
    const result = calculateEstimate(estimate);
    const { discount, vat } = estimate.order;
    const rows = [
      ...(client ? [[translate('calc_client'), client], []] : []),
      ['column_name', 'column_size', 'column_count', 'column_unit', 'column_each', 'column_sum'].map((key) => translate(key)),
      ...estimate.items.map((item, index) => {
        const { block, each, sum } = result.doors[index];
        return [`${getTitle(index)}. ${getKind(item)}`, getSize(block), item.quantity, translate('unit_piece'), each, sum];
      }),
      ...result.works.map(({ name, quantity, unit, rate, sum }) => [translate(`price_${name}`), '', quantity, getUnit(unit, quantity), rate, sum]),
      ...(discount ? [[translate('calc_discount_line', { value: discount }), '', '', '', '', -result.discount]] : []),
      ...(vat ? [[translate('calc_vat_line', { value: vat }), '', '', '', '', result.vat]] : []),
      [translate('total'), '', '', '', '', result.sum],
    ];
    return new File([makeTable(rows)], 'estimate.csv', { type: 'text/csv;charset=utf-8' });
  }

  function getText() {
    const result = calculateEstimate(estimate);
    return [
      translate('estimate_title'),
      '',
      ...estimate.items.map((item, index) => `${index + 1}. ${getKind(item)}, ${getSize(result.doors[index].block)}, ${getCount(item.quantity)}: ${formatPrice(result.doors[index].sum)}`),
      ...getTotals(result).slice(1).map(({ name, value }) => `${name}: ${value}`),
      `${translate('total')}: ${formatPrice(result.sum)}`,
      ...(isExample(estimate.prices) ? [translate('calc_example')] : []),
      '',
      getOwnLink(),
    ].join('\n');
  }

  return {
    change: (look) => changeItem((item) => ({ ...item, ...pickLook(normalizeDoor({ ...item, ...look })) })),
    enter,
    // The door of the calculator is a drawing with sizes, nobody opens it.
    knock() {},
    render,
    open(hash) {
      const opened = decodeEstimate(hash, doorLook);
      if (opened) {
        estimate = opened;
        isOwn = [encode(), null].includes(storage.get(ESTIMATE_KEY));
        selected = isOwn ? toIndex(storage.get(SELECTED_KEY)) : 0;
      }
      render();
    },
  };
}

const pickLook = ({ width, height, ...look }) => look;
