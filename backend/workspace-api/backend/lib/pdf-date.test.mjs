import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { formatInvoiceDate } from './pdf-date.js';
import { invoicePdf } from './invoice-pdf.js';

const parseDate = pg.types.getTypeParser(1082);
test('SQL DATE remains the same calendar day, even when its UTC ISO day differs', () => {
  assert.equal(formatInvoiceDate(parseDate('2026-12-20')), '20. 12. 2026');
  assert.equal(formatInvoiceDate('2026-12-20T00:00:00.000Z'), '20. 12. 2026');
  assert.equal(formatInvoiceDate(null), 'Neuvedený');
  assert.equal(formatInvoiceDate(new Date(NaN)), 'Neuvedený');
});
test('generated incoming-invoice PDF contains both saved dates and the amount', async () => {
  const pdf = await invoicePdf({ invoice_number:'TEST-PDF',party:'TEST supplier',issue_date:parseDate('2026-12-13'),due_date:parseDate('2026-12-20'),currency:'EUR',status:'unpaid',amount_without_vat:50,vat_amount:0,total_amount:50,items:[{name:'TEST service',qty:1,price:50,vat:0}] });
  const task = getDocument({data:Uint8Array.from(pdf),useSystemFonts:true});
  try {const page = await (await task.promise).getPage(1);const text=(await page.getTextContent()).items.map(x=>x.str).join(' ');assert.match(text,/13\. 12\. 2026/);assert.match(text,/20\. 12\. 2026/);assert.match(text,/50,00/);assert.doesNotMatch(text,/Neuvedený/);}
  finally {await task.destroy();}
});
