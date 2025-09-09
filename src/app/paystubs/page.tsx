
'use client';

import { useState } from 'react';
import {
  Sidebar,
  SidebarProvider,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  Briefcase,
  Home as HomeIcon,
  LineChart,
  Repeat,
  Settings,
  Shield,
  Wallet,
  Receipt,
} from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Logo } from '@/components/logo';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Money } from '@/utils/money';
import { type OcrParsePaystubOutput } from '@/ai/flows/ocr-parse-paystub';

// This is a placeholder for the data that would be fetched from Firestore.
const placeholderPaystubs: (OcrParsePaystubOutput & { pid: string })[] = [
    {
        pid: '1',
        fileName: 'paystub-acme-corp-1.pdf',
        status: 'parsed',
        payDate: '2024-07-15',
        netC: 185023,
        employer: 'Acme Corp',
        payNumber: '12345',
        periodStart: '2024-07-01',
        periodEnd: '2024-07-15',
        grossC: 250000,
        taxesC: 45000,
        benefitsC: 19977,
        items: [],
        confidence: 0.95,
        warnings: [],
    },
    {
        pid: '2',
        fileName: 'paystub-acme-corp-2.pdf',
        status: 'needs_review',
        payDate: '2024-06-30',
        netC: 184511,
        employer: 'Acme Corp',
        payNumber: '12344',
        periodStart: '2024-06-16',
        periodEnd: '2024-06-30',
        grossC: 249500,
        taxesC: 44989,
        benefitsC: 20000,
        items: [],
        confidence: 0.88,
        warnings: ['Net pay mismatch'],
    }
];

export default function PaystubsPage() {
  const [paystubs, setPaystubs] = useState(placeholderPaystubs);
  
  const handleUploadSuccess = (newPaystub: OcrParsePaystubOutput) => {
    // In a real app, this would be the data returned from Firestore.
    const newPaystubWithId = { ...newPaystub, pid: Date.now().toString() };
    setPaystubs(prevPaystubs => [newPaystubWithId, ...prevPaystubs]);
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
      <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2">
              <Logo className="w-6 h-6 text-accent" />
              <h1 className="text-xl font-semibold font-headline text-sidebar-foreground">
                Bolt
              </h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Dashboard">
                  <Link href="/">
                    <HomeIcon />
                    <span className="font-headline">Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Shifts">
                  <Link href="#">
                    <Briefcase />
                    <span className="font-headline">Shifts</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Debts">
                  <Link href="#">
                    <Wallet />
                    <span className="font-headline">Debts</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Paystubs" isActive>
                   <Link href="/paystubs">
                    <Receipt />
                    <span className="font-headline">Paystubs</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Reconciliation">
                  <Link href="#">
                    <Repeat />
                    <span className="font-headline">Reconciliation</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Reports">
                  <Link href="#">
                    <LineChart />
                    <span className="font-headline">Reports</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Rules">
                  <Link href="#">
                    <Shield />
                    <span className="font-headline">Rules</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Settings">
                  <Link href="#">
                    <Settings />
                    <span className="font-headline">Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center gap-3 px-2 py-1">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src="https://picsum.photos/100/100" alt="User Avatar" data-ai-hint="profile picture" />
                    <AvatarFallback>SM</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col text-left">
                    <span className="font-semibold text-sm text-sidebar-foreground">
                      Sam Mutalib
                    </span>
                    <span className="text-xs text-sidebar-foreground/70">
                      sam@bolt.dev
                    </span>
                  </div>
                </div>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex-1">
          <DashboardHeader title="Paystubs" onUploadSuccess={handleUploadSuccess}/>
          <main className="p-4 md:p-6 lg:p-8">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Uploaded Paystubs</CardTitle>
                <CardDescription>
                  Review and manage your uploaded paystub documents.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>File Name</TableHead>
                      <TableHead>Pay Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Net Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paystubs.map((stub) => (
                      <TableRow key={stub.pid}>
                        <TableCell className="font-medium">{stub.fileName}</TableCell>
                        <TableCell>{stub.payDate}</TableCell>
                        <TableCell>
                           <Badge variant={stub.status === 'parsed' ? 'secondary' : 'outline'} className="text-xs">
                              {stub.status.replace('_', ' ')}
                           </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">{Money.format(stub.netC ?? 0)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
