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
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Logo } from '@/components/logo';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { FinancialCoach } from '@/components/dashboard/financial-coach';
import { PaycheckForecast } from '@/components/dashboard/paycheck-forecast';
import { SpendingChart } from '@/components/dashboard/spending-chart';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';

export default function Home() {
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
                <SidebarMenuButton tooltip="Dashboard" isActive>
                  <HomeIcon />
                  <span className="font-headline">Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Shifts">
                  <Briefcase />
                  <span className="font-headline">Shifts</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Debts">
                  <Wallet />
                  <span className="font-headline">Debts</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Reconciliation">
                  <Repeat />
                  <span className="font-headline">Reconciliation</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Reports">
                  <LineChart />
                  <span className="font-headline">Reports</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Rules">
                  <Shield />
                  <span className="font-headline">Rules</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Settings">
                  <Settings />
                  <span className="font-headline">Settings</span>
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
          <DashboardHeader />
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
