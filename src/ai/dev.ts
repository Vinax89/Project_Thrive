import { config } from 'dotenv';
config();

import '@/ai/flows/financial-recommendations.ts';
import '@/ai/flows/ocr-parse-paystub.ts';
import '@/ai/flows/transaction-sync.ts';
