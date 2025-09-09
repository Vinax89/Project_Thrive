
'use server';

import {
  financialRecommendations,
  type FinancialRecommendationsInput,
} from '@/ai/flows/financial-recommendations';
import {
  ocrParsePaystub,
  type OcrParsePaystubOutput,
} from '@/ai/flows/ocr-parse-paystub';
import {
    transactionSync,
    type TransactionSyncInput,
    type TransactionSyncOutput,
} from '@/ai/flows/transaction-sync';
import { z } from 'zod';
import { FormSchema, type FinancialAdviceResponse } from '@/lib/schema';
import { revalidatePath } from 'next/cache';
import { auth, db } from '@/lib/firebase-admin';
import { collection, writeBatch, doc } from 'firebase/firestore';


// NOTE: This is a placeholder for where we'll implement secure server actions.
// This will involve checking for user authentication and authorization
// before executing the flows, as per SPEC-018.

export async function getFinancialAdvice(
  data: z.infer<typeof FormSchema>
): Promise<FinancialAdviceResponse> {
  const validatedFields = FormSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      formErrors: validatedFields.error.formErrors,
    };
  }
  
  try {
    const input: FinancialRecommendationsInput = {
      ...validatedFields.data,
      debts: validatedFields.data.debts.map(d => ({
        ...d,
        interestRate: d.interestRate / 100,
      })),
    };
    
    const result = await financialRecommendations(input);

    return {
      submission: validatedFields.data,
      recommendations: result.recommendations,
    };
  } catch (error) {
    console.error(error);
    return {
      submission: validatedFields.data,
      error: 'Failed to get financial advice. Please try again later.',
    };
  }
}

export async function processDocument(
  fileDataUri: string,
  fileName: string,
  docType: 'paystub' | 'schedule'
): Promise<OcrParsePaystubOutput | { error: string }> {
  try {
    if (docType === 'paystub') {
      // In a real app, you would perform auth checks here to ensure
      // the user is allowed to upload documents.
      const result = await ocrParsePaystub({
        documentDataUri: fileDataUri,
        fileName,
      });

      // This is a placeholder for saving to a database.
      console.log('Parsed Paystub:', result);
      
      // In a real app, you would save `result` to Firestore here
      // and then revalidate the path to show the new data.
      revalidatePath('/paystubs');
      return result;

    } else {
      // Handle schedule processing in the future
      return { error: 'Schedule processing is not yet implemented.' };
    }
  } catch (error) {
    console.error('Error processing document:', error);
    return {
      error: 'An unexpected error occurred while processing the document.',
    };
  }
}

export async function syncTransactions(uid: string) {
    if (!uid) {
        return { error: 'User is not authenticated.' };
    }
    try {
        // In a real app, we'd get the plaidItemId and cursor from Firestore.
        const input: TransactionSyncInput = {
            plaidItemId: 'placeholder-item-id',
            accessToken: 'placeholder-access-token',
            cursor: null,
        };

        const result = await transactionSync(input);

        const batch = writeBatch(db);
        const txCol = collection(db, 'users', uid, 'transactions');
        
        result.added.forEach((t) => {
            const docRef = doc(txCol, t.transaction_id);
            batch.set(docRef, {
                amountC: Math.round(t.amount * 100),
                isoDate: t.date,
                description: t.name,
                merchant: t.merchant_name || null,
                pending: t.pending,
                accountId: t.account_id,
                plaidTxId: t.transaction_id,
                category: t.category?.[0] || 'Uncategorized',
            }, { merge: true });
        });
        
        // In a real app you'd also handle modified and removed transactions.

        await batch.commit();

        revalidatePath('/'); // Revalidate the dashboard page
        return { added: result.added.length };

    } catch (error) {
        console.error('Error syncing transactions:', error);
        return { error: 'Failed to sync transactions.' };
    }
}
