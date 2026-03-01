import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FileType } from "lucide-react";
import PDFEditor from "@/components/elements/PDFEditor";

interface PDFFormFillerProps {
  file: File;
  attachments: any[];
  onAnnotationsChange: (arr: any) => void;
  pdfLoading: boolean;
  setPdfLoading: (val: boolean) => void;
  pdfIndex: number;
  setDateCollector: (fn: any) => void;
  onOpenChange: (open: boolean) => void;
}

export function PDFFormFiller({
  file,
  attachments,
  onAnnotationsChange,
  pdfLoading,
  setPdfLoading,
  pdfIndex,
  setDateCollector,
  onOpenChange,
}: PDFFormFillerProps) {
  return (
    <div className="w-full h-96 grid place-items-center">
      <div className="grid place-items-center gap-4 w-fit">
        <Dialog onOpenChange={onOpenChange}>
          <FileType size={64} />
          <DialogTrigger>
            <Button type="button" className="bg-brand-600 hover:bg-brand-700">
              Click to fill the form
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[90vw] max-w-[100vw]">
            <PDFEditor
              url={file}
              annotations={attachments || []}
              setAnnotations={onAnnotationsChange}
              pdfLoading={pdfLoading}
              setPdfLoading={setPdfLoading}
              pdfIndex={pdfIndex}
              onSave={() => {}}
              mode="fill"
              setDateCollector={setDateCollector}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
