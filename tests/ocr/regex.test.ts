import { extractMoneyC, extractDateISO } from '../../functions/src/ocr/regex';

test('extracts money', ()=>{
  expect(extractMoneyC('Total $12.34', 'Total')).toBe(1234);
  expect(extractMoneyC('Amount Due: 1,234.56', 'Amount Due')).toBe(123456);
});

test('extracts dates', ()=>{
  expect(extractDateISO('Date 1/2/2025')).toBe('2025-01-02');
});
