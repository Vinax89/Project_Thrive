
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { processDocument } from '@/lib/actions';
import { type OcrParsePaystubOutput } from '@/ai/flows/ocr-parse-paystub';
import { useAuth } from '@/hooks/use-auth';

export function UploadDocumentDialog({ onUploadSuccess }: { onUploadSuccess?: (doc: OcrParsePaystubOutput) => void }) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState<'paystub' | 'schedule'>('paystub');
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        variant: 'destructive',
        title: 'No File Selected',
        description: 'Please select a file to upload.',
      });
      return;
    }
     if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to upload documents.',
      });
      return;
    }

    setIsUploading(true);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64File = reader.result as string;
      try {
        const result = await processDocument(user.uid, base64File, file.name, docType);
        if ('error' in result && result.error) {
           toast({
            variant: 'destructive',
            title: 'Upload Failed',
            description: result.error,
          });
        } else {
          toast({
            title: 'Upload Successful',
            description: `${file.name} has been sent for processing.`,
          });
          // Pass the successful result to the parent component
          if (onUploadSuccess && docType === 'paystub') {
            onUploadSuccess(result as OcrParsePaystubOutput);
          }
          setOpen(false); // Close dialog on success
        }
      } catch (e) {
         toast({
          variant: 'destructive',
          title: 'Upload Failed',
          description: 'An unexpected error occurred.',
        });
      } finally {
        setIsUploading(false);
        setFile(null); // Reset file input
      }
    };
    reader.onerror = (error) => {
      console.error('Error reading file:', error);
      toast({
        variant: 'destructive',
        title: 'File Read Error',
        description: 'Could not read the selected file.',
      });
      setIsUploading(false);
    };
  };
  
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
        setFile(null); // Reset file on close
    }
    setOpen(isOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">
          <UploadCloud className="mr-2 h-4 w-4" />
          Upload Document
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Upload Document</DialogTitle>
          <DialogDescription>
            Upload a paystub or work schedule to automatically track your earnings and shifts.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="doc-type" className="text-right">
              Type
            </Label>
            <Select
              value={docType}
              onValueChange={(value: 'paystub' | 'schedule') => setDocType(value)}
            >
              <SelectTrigger id="doc-type" className="col-span-3">
                <SelectValue placeholder="Select document type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="paystub">Paystub</SelectItem>
                <SelectItem value="schedule">Schedule</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="file-upload" className="text-right">
              File
            </Label>
            <Input id="file-upload" type="file" className="col-span-3" onChange={handleFileChange} accept=".pdf,.png,.jpg,.jpeg" />
          </div>
        </div>
        <DialogFooter>
           <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={handleUpload} disabled={isUploading || !file}>
            {isUploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="mr-2 h-4 w-4" />
            )}
            <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
