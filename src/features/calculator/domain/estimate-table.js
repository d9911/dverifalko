/** A cell that starts like a formula would be run by a spreadsheet, so it gets an apostrophe. */
function cell(value) {
  const text = typeof value === 'number' ? String(value) : String(value ?? '').replace(/^([=+\-@\t\r])/, "'$1");
  return /[";\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** A table for Excel and Google Sheets: the mark at the start keeps letters of every language readable. */
export const makeTable = (rows) => `\uFEFF${rows.map((row) => row.map(cell).join(';')).join('\r\n')}\r\n`;
