import test from 'node:test';
import assert from 'node:assert/strict';
import { invoiceInput } from './validation.js';

const sample = { invoice_number: 'TEST', supplier: 'TEST supplier', customer: 'TEST customer', issue_date: '2026-12-13', items: [{name:'TEST service',qty:3,price:100,vat:23}], total_amount:369 };

test('incoming invoices require an explicit due date', () => {
  for (const due_date of [undefined, null, '']) assert.throws(() => invoiceInput({...sample,due_date}, 'input'), { status: 400, message: /splatnosti/ });
});
test('incoming invoice preserves a valid due date and calculated totals', () => {
  const result = invoiceInput({...sample,due_date:'2026-12-20'}, 'input');
  assert.deepEqual([result.due_date,result.amount_without_vat,result.vat_amount,result.total_amount], ['2026-12-20',300,69,369]);
});
test('incoming invoice rejects a due date before issuance or invalid calendar date', () => {
  for (const due_date of ['2026-12-12','2026-02-31']) assert.throws(() => invoiceInput({...sample,due_date}, 'input'), {status:400});
});
test('outgoing invoice still allows an omitted due date', () => {
  assert.equal(invoiceInput(sample,'output').due_date,null);
});
