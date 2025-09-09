
'use server';
/**
 * @fileOverview An AI flow for parsing paystubs using OCR.
 *
 * - ocrParsePaystub - A function that handles the paystub parsing process.
 * - OcrParsePaystubInput - The input type for the ocrParsePaystub function.
 * - OcrParsePaystubOutput - The return type for the ocrParsePaystub function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { Money } from '@/utils/money';

const OcrParsePaystubInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A paystub document (PDF, PNG, JPG), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
    fileName: z.string().describe('The original name of the file.'),
});
export type OcrParsePaystubInput = z.infer<typeof OcrParsePaystubInputSchema>;

const PaystubItemSchema = z.object({
  code: z.string().describe('The earning/deduction code (e.g., REG, OT, 401k).'),
  label: z.string().describe('The description of the line item.'),
  hours: z.number().optional().describe('Hours worked for this line item.'),
  rateC: z.number().optional().describe('Hourly rate in cents.'),
  amountC: z.number().describe('The amount in cents for this line item.'),
});

const OcrParsePaystubOutputSchema = z.object({
  status: z.enum(['uploaded', 'processing', 'parsed', 'needs_review', 'final']).describe('The processing status of the paystub.'),
  employer: z.string().nullable().describe('The name of the employer.'),
  payNumber: z.string().nullable().describe('The paystub or check number.'),
  periodStart: z.string().nullable().describe('The start date of the pay period (YYYY-MM-DD).'),
  periodEnd: z.string().nullable().describe('The end date of the pay period (YYYY-MM-DD).'),
  payDate: z.string().nullable().describe('The date the payment was issued (YYYY-MM-DD).'),
  grossC: z.number().nullable().describe('Gross pay in cents.'),
  netC: z.number().nullable().describe('Net pay in cents.'),
  taxesC: z.number().nullable().describe('Total taxes in cents.'),
  benefitsC: z.number().nullable().describe('Total cost of benefits/deductions in cents.'),
  items: z.array(PaystubItemSchema).describe('A list of all line items on the paystub (earnings, taxes, deductions).'),
  confidence: z.number().min(0).max(1).describe('The overall confidence score of the parsed data (0 to 1).'),
  warnings: z.array(z.string()).describe('Any warnings or issues detected during parsing.'),
  fileName: z.string().describe('The original name of the file.'),
});
export type OcrParsePaystubOutput = z.infer<typeof OcrParsePaystubOutputSchema>;

export async function ocrParsePaystub(
  input: OcrParsePaystubInput
): Promise<OcrParsePaystubOutput> {
  return ocrParsePaystubFlow(input);
}

const prompt = ai.definePrompt({
  name: 'ocrParsePaystubPrompt',
  input: { schema: OcrParsePaystubInputSchema },
  output: { schema: OcrParsePaystubOutputSchema },
  prompt: `You are an expert OCR and data extraction agent specializing in financial documents.
Your task is to analyze the provided paystub document and extract the specified fields with the highest possible accuracy.

- Analyze the document provided in the 'documentDataUri' field.
- Extract all fields defined in the output schema.
- Pay close attention to dates and financial figures. Convert all monetary values to cents. Dates should be in YYYY-MM-DD format.
- If a key field like a date or gross/net pay is missing, the confidence should be low and the status should be 'needs_review'.
- If the document does not appear to be a paystub, set the confidence to 0 and add a warning.
- Set the fileName from the input.
- Set the initial status to 'parsed' if confidence is high, otherwise 'needs_review'.

Document: {{media url=documentDataUri}}`,
});

const ocrParsePaystubFlow = ai.defineFlow(
  {
    name: 'ocrParsePaystubFlow',
    inputSchema: OcrParsePaystubInputSchema,
    outputSchema: OcrParsePaystubOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
