
"use client";

import { useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MinusCircle, PlusCircle, Sparkles } from "lucide-react";
import { getFinancialAdvice } from "@/lib/actions";
import { FormSchema, type FinancialAdviceResponse } from "@/lib/schema";
import { useToast } from "@/hooks/use-toast";

export function FinancialCoach() {
  const [result, setResult] = useState<FinancialAdviceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      income: 5000,
      expenses: 3500,
      savings: 10000,
      financialGoals: "Pay off debt quickly and save for a down payment on a house.",
      debts: [
        {
          name: "Credit Card",
          balance: 15000,
          interestRate: 22.5,
          minimumPayment: 300,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "debts",
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await getFinancialAdvice(data);
      if(response.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: response.error,
        });
      }
      setResult(response);
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Submission Error",
        description: "An unexpected error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-accent" />
          <CardTitle className="font-headline">AI Financial Coach</CardTitle>
        </div>
        <CardDescription>
          Get personalized recommendations to improve your debt planning and
          overall fiscal fitness.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {result?.recommendations ? (
          <div className="prose prose-sm max-w-none text-card-foreground">
            <h3 className="font-headline text-lg text-primary">Your Recommendations</h3>
            {result.recommendations.split('\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
            <Button onClick={() => setResult(null)} className="mt-4">
              Start Over
            </Button>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="income"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Income ($)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="5000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expenses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Expenses ($)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="3500" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="savings"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Savings ($)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="10000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div>
                <h4 className="font-headline text-md font-medium mb-2">Your Debts</h4>
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-1 md:grid-cols-[1fr,1fr,1fr,1fr,auto] gap-2 items-start mb-2 p-2 border rounded-md">
                     <FormField
                      control={form.control}
                      name={`debts.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl><Input placeholder="Credit Card" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name={`debts.${index}.balance`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Balance ($)</FormLabel>
                          <FormControl><Input type="number" placeholder="15000" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`debts.${index}.interestRate`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>APR (%)</FormLabel>
                          <FormControl><Input type="number" step="0.01" placeholder="22.5" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name={`debts.${index}.minimumPayment`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min. Pay ($)</FormLabel>
                          <FormControl><Input type="number" placeholder="300" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="mt-8">
                      <MinusCircle className="h-5 w-5" />
                    </Button>
                  </div>
                ))}
                 <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ name: "", balance: 0, interestRate: 0, minimumPayment: 0 })}
                  className="mt-2"
                >
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Debt
                </Button>
                <FormMessage>{form.formState.errors.debts?.message}</FormMessage>

              </div>
              
              <FormField
                control={form.control}
                name="financialGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Financial Goals</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe your financial goals..." {...field} />
                    </FormControl>
                    <FormDescription>
                      e.g., pay off debt, save for a house, invest more.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Getting Advice...
                  </>
                ) : (
                  <>Get Advice</>
                )}
              </Button>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}
