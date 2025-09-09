'use client';

import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Upload, PlusCircle } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

export function DashboardHeader() {
  const isMobile = useIsMobile();

  return (
    <header className="sticky top-0 z-10 flex h-[57px] items-center gap-4 border-b bg-card px-4">
       {isMobile && <SidebarTrigger />}
      <h1 className="flex-1 text-xl font-bold font-headline tracking-tighter">
        Dashboard
      </h1>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm">
          <Upload className="mr-2 h-4 w-4" />
          Import CSV
        </Button>
        <Button size="sm">
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Shift
        </Button>
      </div>
    </header>
  );
}
