
import { z } from 'zod';

const debtSchema = z.object({
  name: z.string().min(1, 'Debt name is required.'),
  balance: z.coerce.number().positive('Balance must be a positive number.'),
  interestRate: z.coerce.number().min(0, 'Interest rate cannot be negative.').max(100, 'Interest rate seems too high.'),
  minimumPayment: z.coerce.number().positive('Minimum payment must be a positive number.'),
});

export const FormSchema = z.object({
  income: z.coerce.number().positive({ message: 'Monthly income is required.'}),
  expenses: z.coerce.number().positive({ message: 'Monthly expenses are required.'}),
  savings: z.coerce.number().nonnegative({ message: 'Savings must be a positive number.'}),
  financialGoals: z.string().min(10, 'Please describe your financial goals.'),
  debts: z.array(debtSchema).min(1, 'Please add at least one debt.'),
});

export type FinancialAdviceResponse = {
  formErrors?: z.ZodError<z.infer<typeof FormSchema>>['formErrors'];
  submission?: z.infer<typeof FormSchema>;
  recommendations?: string;
  error?: string;
};
