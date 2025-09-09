
'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { UploadDocumentDialog } from '@/components/upload-document-dialog';
import { type OcrParsePaystubOutput } from '@/ai/flows/ocr-parse-paystub';


export function DashboardHeader({ title, onUploadSuccess }: { title: string, onUploadSuccess?: (doc: OcrParsePaystubOutput) => void }) {
  const isMobile = useIsMobile();

  return (
    <header className="sticky top-0 z-10 flex h-[57px] items-center gap-4 border-b bg-card px-4">
      {isMobile && <SidebarTrigger />}
      <h1 className="flex-1 text-xl font-bold font-headline tracking-tighter">
        {title}
      </h1>
      <UploadDocumentDialog onUploadSuccess={onUploadSuccess} />
    </header>
  );
}
