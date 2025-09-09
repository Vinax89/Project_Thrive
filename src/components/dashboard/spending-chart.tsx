"use client";

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartTooltip, ChartTooltipContent, ChartContainer } from "@/components/ui/chart";
import { LineChart } from "lucide-react";
import { Money } from "@/utils/money";

const data = [
  { name: "Groceries", total: Math.floor(Math.random() * 50000) + 10000 },
  { name: "Utilities", total: Math.floor(Math.random() * 50000) + 10000 },
  { name: "Transport", total: Math.floor(Math.random() * 50000) + 10000 },
  { name: "Dining", total: Math.floor(Math.random() * 50000) + 10000 },
  { name: "Shopping", total: Math.floor(Math.random() * 50000) + 10000 },
  { name: "Health", total: Math.floor(Math.random() * 50000) + 10000 },
];

export function SpendingChart() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
            <LineChart className="w-6 h-6 text-primary" />
            <CardTitle className="font-headline">Spending Overview</CardTitle>
        </div>
        <CardDescription>Your spending breakdown for this month.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={{}} className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value / 100}`}
                />
                 <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent 
                    formatter={(value) => Money.format(value as number)}
                    indicator="dot"
                    />}
                />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
