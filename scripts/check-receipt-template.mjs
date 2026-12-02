import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const marker = 'popup.document.write(`';
const start = source.indexOf(marker);
const end = start < 0 ? -1 : source.indexOf('`);', start + marker.length);

if (start < 0 || end < 0) {
  console.error('Receipt safety check failed: payment receipt HTML was not found.');
  process.exit(1);
}

const receiptHtml = source.slice(start + marker.length, end);
const brokenAmount = /GH₵\s*\{\s*amount\s*\}/;
const brokenBalance = /GH₵\s*\{\s*outstandingBalance\./;

if (brokenAmount.test(receiptHtml) || brokenBalance.test(receiptHtml)) {
  console.error('Receipt safety check failed: a JavaScript value is being printed as literal text.');
  process.exit(1);
}

if (!receiptHtml.includes('GH₵ ${amount}')) {
  console.error('Receipt safety check failed: the payment amount is not dynamically inserted.');
  process.exit(1);
}

if (!receiptHtml.includes('${escapeHtml(balanceLabel)}')) {
  console.error('Receipt safety check failed: the account balance is not dynamically inserted safely.');
  process.exit(1);
}

console.log('Payment receipt safety check passed.');
