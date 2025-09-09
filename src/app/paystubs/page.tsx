
'use client';

import { useState, useEffect } from 'react';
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
  LogOut,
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
import { withAuth, useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { getAuth, signOut } from 'firebase/auth';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

type Paystub = OcrParsePaystubOutput & { id: string };

function PaystubsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [paystubs, setPaystubs] = useState<Paystub[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const paystubsCol = collection(db, 'users', user.uid, 'paystubs');
    const q = query(paystubsCol, orderBy('payDate', 'desc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedPaystubs: Paystub[] = [];
      querySnapshot.forEach((doc) => {
        fetchedPaystubs.push({ id: doc.id, ...doc.data() } as Paystub);
      });
      setPaystubs(fetchedPaystubs);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching paystubs: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSignOut = () => {
    const auth = getAuth();
    signOut(auth).then(() => {
      router.push('/login');
    }).catch((error) => {
      console.error('Sign out error', error);
    });
  };

  const handleUploadSuccess = (newPaystub: OcrParsePaystubOutput) => {
    // The onSnapshot listener will handle the UI update automatically.
    // This function can be used for additional client-side logic if needed.
    console.log('Upload successful, new paystub data:', newPaystub);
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
                 <SidebarMenuButton asChild tooltip="Sign Out" onClick={handleSignOut}>
                  <button>
                    <LogOut />
                    <span className="font-headline">Sign Out</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center gap-3 px-2 py-1">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user?.photoURL ?? "https://picsum.photos/100/100"} alt="User Avatar" data-ai-hint="profile picture" />
                    <AvatarFallback>{user?.displayName?.charAt(0) ?? 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col text-left">
                    <span className="font-semibold text-sm text-sidebar-foreground">
                      {user?.displayName ?? 'User'}
                    </span>
                    <span className="text-xs text-sidebar-foreground/70">
                      {user?.email ?? ''}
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
                    {loading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <TableRow key={`skel-${i}`}>
                          <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-6 w-28 rounded-full" /></TableCell>
                          <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                        </TableRow>
                      ))
                    ) : paystubs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          No paystubs uploaded yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      paystubs.map((stub) => (
                        <TableRow key={stub.id}>
                          <TableCell className="font-medium">{stub.fileName}</TableCell>
                          <TableCell>{stub.payDate}</TableCell>
                          <TableCell>
                            <Badge variant={stub.status === 'parsed' ? 'secondary' : 'outline'} className="capitalize">
                                {stub.status.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono">{Money.format(stub.netC ?? 0)}</TableCell>
                        </TableRow>
                      ))
                    )}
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

export default withAuth(PaystubsPage);
