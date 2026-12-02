import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const receiptMatch = source.match(/popup\\.document\\.write\\(\x60([\\s\\S]*?)\x60\\);/);

if (!receiptMatch) {
  console.error('Receipt safety check failed: payment receipt HTML was not found.');
  process.exit(1);
}

const receiptHtml = receiptMatch[1];
const brokenAmount = /GH₵\\s*\\{\\s*amount\\s*\\}/;
const brokenBalance = /GH₵\\s*\\{\\s*outstandingBalance\\./;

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
