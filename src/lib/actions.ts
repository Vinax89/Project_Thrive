
'use server';

import {
  financialRecommendations,
  type FinancialRecommendationsInput,
} from '@/ai/flows/financial-recommendations';
import {
  ocrParsePaystub,
  type OcrParsePaystubOutput,
} from '@/ai/flows/ocr-parse-paystub';
import { z } from 'zod';
import { FormSchema, type FinancialAdviceResponse } from '@/lib/schema';
import { revalidatePath } from 'next/cache';

// TODO: Implement secureCall wrapper as per SPEC-018.
// This will involve checking for user authentication and authorization
// before executing the flows. For now, we will proceed with the
// understanding that this is a required enhancement.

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
