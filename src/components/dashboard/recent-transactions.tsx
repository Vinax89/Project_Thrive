import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Money } from "@/utils/money";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Repeat } from 'lucide-react';

const transactions = [
  {
    description: "Starbucks",
    amount: -575,
    date: "2024-07-15",
    status: "Cleared",
  },
  {
    description: "Paycheck - Acme Corp",
    amount: 185023,
    date: "2024-07-15",
    status: "Cleared",
  },
  {
    description: "Netflix Subscription",
    amount: -1549,
    date: "2024-07-14",
    status: "Cleared",
  },
  {
    description: "Gas Station",
    amount: -4520,
    date: "2024-07-13",
    status: "Cleared",
  },
  {
    description: "Trader Joe's",
    amount: -8512,
    date: "2024-07-12",
    status: "Pending",
  },
   {
    description: "Amazon.com",
    amount: -11245,
    date: "2024-07-11",
    status: "Cleared",
  },
];

export function RecentTransactions() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
            <Repeat className="w-6 h-6 text-primary" />
            <CardTitle className="font-headline">Recent Transactions</CardTitle>
        </div>
        <CardDescription>
          A log of your recent financial activities.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="font-medium">{transaction.description}</div>
                    <div className="text-sm text-muted-foreground">
                      {transaction.date} -{' '}
                       <Badge variant={transaction.status === 'Cleared' ? 'secondary' : 'outline'} className="text-xs">
                          {transaction.status}
                       </Badge>
                    </div>
                  </TableCell>
                  <TableCell className={`text-right font-medium ${transaction.amount > 0 ? 'text-green-600' : ''}`}>
                    {Money.format(transaction.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
