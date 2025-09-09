
'use server';
/**
 * @fileOverview A Genkit flow for synchronizing transactions with Plaid.
 *
 * This file defines the logic for fetching transaction updates from Plaid for a given item.
 * It handles fetching new, modified, and removed transactions and provides them in a structured output.
 *
 * The file exports:
 * - `transactionSync`: The main function to trigger the transaction sync process.
 * - `TransactionSyncInput`: The Zod schema for the input of the `transactionSync` flow.
 * - `TransactionSyncOutput`: The Zod schema for the output of the `transactionSync` flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// NOTE: In a real application, the Plaid client would be initialized here.
// For now, we will simulate the Plaid API response.
// import { PlaidApi, Configuration, PlaidEnvironments } from 'plaid';

// const plaidClient = new PlaidApi(new Configuration({
//   basePath: PlaidEnvironments.sandbox,
//   baseOptions: {
//     headers: {
//       'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
//       'PLAID-SECRET': process.env.PLAID_SECRET,
//     },
//   },
// }));

const TransactionSchema = z.object({
  transaction_id: z.string(),
  account_id: z.string(),
  amount: z.number(),
  date: z.string().describe('YYYY-MM-DD'),
  name: z.string(),
  merchant_name: z.string().optional().nullable(),
  pending: z.boolean(),
  category: z.array(z.string()).optional().nullable(),
});

export const TransactionSyncInputSchema = z.object({
  plaidItemId: z.string().describe('The Plaid item ID to sync transactions for.'),
  accessToken: z.string().describe("The Plaid access token for the item."),
  cursor: z.string().optional().nullable().describe('The cursor from the previous sync response.'),
});
export type TransactionSyncInput = z.infer<typeof TransactionSyncInputSchema>;


export const TransactionSyncOutputSchema = z.object({
  added: z.array(TransactionSchema),
  modified: z.array(TransactionSchema),
  removed: z.array(z.object({ transaction_id: z.string() })),
  next_cursor: z.string(),
});
export type TransactionSyncOutput = z.infer<typeof TransactionSyncOutputSchema>;

export async function transactionSync(input: TransactionSyncInput): Promise<TransactionSyncOutput> {
  return transactionSyncFlow(input);
}


const transactionSyncFlow = ai.defineFlow(
  {
    name: 'transactionSyncFlow',
    inputSchema: TransactionSyncInputSchema,
    outputSchema: TransactionSyncOutputSchema,
  },
  async (input) => {
    console.log('Starting transaction sync for item:', input.plaidItemId);

    // This is where you would call the Plaid API.
    // const response = await plaidClient.transactionsSync({
    //   access_token: input.accessToken,
    //   cursor: input.cursor || undefined,
    // });
    // return response.data;
    
    // For now, returning mock data to simulate the Plaid API response.
    const mockResponse: TransactionSyncOutput = {
      added: [
        { transaction_id: '1', account_id: 'acc1', amount: -12.50, date: '2024-07-20', name: 'Coffee Shop', merchant_name: 'Local Coffee', pending: false, category: ['Food and Drink', 'Restaurants'] },
        { transaction_id: '2', account_id: 'acc1', amount: 2000, date: '2024-07-19', name: 'Paycheck', merchant_name: 'ACME Corp', pending: false, category: ['Transfer', 'Income'] },
        { transaction_id: '3', account_id: 'acc1', amount: -50.00, date: '2024-07-21', name: 'Bookstore', merchant_name: 'Readers Nook', pending: true, category: ['Shopping', 'Books'] },
      ],
      modified: [],
      removed: [],
      next_cursor: `cursor-${Date.now()}`,
    };

    // In a real app, you'd then write this to Firestore.
    // For now, we are writing directly to Firestore on the client for demo purposes.
    console.log('Mock Plaid sync response:', mockResponse);
    return mockResponse;
  }
);
