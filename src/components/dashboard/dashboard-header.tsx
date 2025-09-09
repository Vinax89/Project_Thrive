
'use client';

import { useState } from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { UploadDocumentDialog } from '@/components/upload-document-dialog';
import { type OcrParsePaystubOutput } from '@/ai/flows/ocr-parse-paystub';
import { Button } from '../ui/button';
import { Loader2, Repeat } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { syncTransactions } from '@/lib/actions';
import { useAuth } from '@/hooks/use-auth';

export function DashboardHeader({ title, onUploadSuccess }: { title: string, onUploadSuccess?: (doc: OcrParsePaystubOutput) => void }) {
  const isMobile = useIsMobile();
  const [isSyncing, setIsSyncing] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleSync = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to sync transactions.',
      });
      return;
    }

    setIsSyncing(true);
    try {
      const result = await syncTransactions(user.uid);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Sync Failed',
          description: result.error,
        });
      } else {
        toast({
          title: 'Sync Successful',
          description: `Added ${result.added} new transactions.`,
        });
      }
    } catch (error) {
       toast({
          variant: 'destructive',
          title: 'Sync Error',
          description: 'An unexpected error occurred during sync.',
        });
    } finally {
      setIsSyncing(false);
    }
  }

  return (
    <header className="sticky top-0 z-10 flex h-[57px] items-center gap-4 border-b bg-card px-4">
      {isMobile && <SidebarTrigger />}
      <h1 className="flex-1 text-xl font-bold font-headline tracking-tighter">
        {title}
      </h1>
      <div className="flex items-center gap-2">
         <Button size="sm" variant="outline" onClick={handleSync} disabled={isSyncing}>
          {isSyncing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Repeat className="mr-2 h-4 w-4" />
          )}
          <span>{isSyncing ? 'Syncing...' : 'Sync Transactions'}</span>
        </Button>
        <UploadDocumentDialog onUploadSuccess={onUploadSuccess} />
      </div>
    </header>
  );
}
