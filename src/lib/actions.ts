
'use server';

import {
  financialRecommendations,
  type FinancialRecommendationsInput,
} from '@/ai/flows/financial-recommendations';
import { z } from 'zod';
import { FormSchema, type FinancialAdviceResponse } from '@/lib/schema';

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
