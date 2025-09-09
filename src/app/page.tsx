
'use client'

import Link from 'next/link';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Logo } from '@/components/logo';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { FinancialCoach } from '@/components/dashboard/financial-coach';
import { PaycheckForecast } from '@/components/dashboard/paycheck-forecast';
import { SpendingChart } from '@/components/dashboard/spending-chart';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { withAuth, useAuth } from '@/hooks/use-auth';
import { getAuth, signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

function Home() {
  const { user } = useAuth();
  const router = useRouter();

  const handleSignOut = () => {
    const auth = getAuth();
    signOut(auth).then(() => {
      router.push('/login');
    }).catch((error) => {
      console.error('Sign out error', error);
    });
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
                <SidebarMenuButton asChild tooltip="Dashboard" isActive>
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
                <SidebarMenuButton asChild tooltip="Paystubs">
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
          <DashboardHeader title="Dashboard" />
          <main className="p-4 md:p-6 lg:p-8 space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <FinancialCoach />
              </div>
              <div className="flex flex-col gap-6">
                <PaycheckForecast />
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
              <div className="lg:col-span-4">
                <SpendingChart />
              </div>
              <div className="lg:col-span-3">
                <RecentTransactions />
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default withAuth(Home);
