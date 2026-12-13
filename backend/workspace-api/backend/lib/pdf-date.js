// pg returns SQL DATE as a Date at local midnight. Keep its local calendar day.
export function formatInvoiceDate(value) {
  const iso = value instanceof Date
    ? (Number.isFinite(value.getTime()) ? [String(value.getFullYear()).padStart(4, '0'), String(value.getMonth() + 1).padStart(2, '0'), String(value.getDate()).padStart(2, '0')].join('-') : '')
    : typeof value === 'string' ? value : '';
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T| )/.exec(iso);
  return match ? match[3] + '. ' + match[2] + '. ' + match[1] : 'Neuvedený';
}
