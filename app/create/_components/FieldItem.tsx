import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CircleX } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PDFEditor from "@/components/elements/PDFEditor";
import { toast } from "sonner";
import type { UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { formSchema } from "@/lib/schemas";

type FormValues = z.infer<typeof formSchema>;

interface FieldItemProps {
  index: number;
  form: UseFormReturn<FormValues>;
  fieldValue: FormValues["dynamicFields"][number];
  onRemove: () => void;
  onUpdate: (index: number, data: FormValues["dynamicFields"][number]) => void;
  annotations: any[];
  setAnnotations: (arr: any[]) => void;
  dateCollector: string[];
  setDateCollector: (arr: any) => void;
  pdfLoading: boolean;
  setPdfLoading: (val: boolean) => void;
  handleOpenChange: (open: boolean) => void;
  handleSave: (index: number, bytes: File) => void;
}

export function FieldItem({
  index,
  form,
  fieldValue,
  onRemove,
  onUpdate,
  annotations,
  setAnnotations,
  dateCollector,
  setDateCollector,
  pdfLoading,
  setPdfLoading,
  handleOpenChange,
  handleSave,
}: FieldItemProps) {
  return (
    <div className="space-y-3 mt-4 py-4 border-t border-surface-border">
      <div className="flex items-center justify-between mb-2">
        <div>
          {index + 1}. {fieldValue?.name || "(Item Name)"}
        </div>
        <button type="button" onClick={onRemove}>
          <CircleX color="#b61a1a" />
        </button>
      </div>

      <FormField
        control={form.control}
        name={`dynamicFields.${index}.type`}
        render={({ field }) => (
          <FormItem>
            <Select
              {...field}
              onValueChange={field.onChange}
              defaultValue="sign"
            >
              <FormControl className="text-blue-500">
                <SelectTrigger>
                  <SelectValue placeholder="Standard File(s)" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="files">Standard File(s)</SelectItem>
                <SelectItem value="sign">E-Signature/Forms</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`dynamicFields.${index}.name`}
        render={({ field }) => (
          <FormItem className="mb-2">
            <FormLabel className="text-slate-400">Item Name</FormLabel>
            <FormControl>
              <Input
                className="!mt-0 text-slate-400"
                placeholder="Item Name"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`dynamicFields.${index}.description`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-slate-400">
              Item Description/Instructions (Optional)
            </FormLabel>
            <FormControl>
              <Input
                className="!mt-0 text-slate-400"
                placeholder="Item Description/Instructions (Optional)"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`dynamicFields.${index}.required`}
        render={({ field }) => (
          <FormItem className="flex items-start space-x-2 space-y-0 py-4">
            <FormControl>
              <Checkbox
                className="data-[state=checked]:bg-brand-600 data-[state=checked]:text-slate-50 rounded"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none cursor-pointer">
              <FormLabel className="text-slate-400 cursor-pointer">
                Required
              </FormLabel>
            </div>
          </FormItem>
        )}
      />

      {fieldValue.type === "sign" && (
        <FormField
          control={form.control}
          name={`dynamicFields.${index}.file`}
          render={({ field }) => (
            <FormItem className="mb-2">
              <FormLabel className="text-slate-400">
                Upload Document (required):
              </FormLabel>
              <FormControl>
                <>
                  <Button type="button">
                    <label className="cursor-pointer">
                      Upload
                      <Input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) => {
                          const f = e.target?.files?.[0];
                          if (f?.type !== "application/pdf") {
                            toast.error("Only PDF files are allowed");
                            return;
                          }
                          onUpdate(index, { ...fieldValue, file: f });
                          const reader = new FileReader();
                          reader.onerror = (e) =>
                            console.error("Error reading file", e);
                          if (f) reader.readAsArrayBuffer(f);
                        }}
                        className="!mt-0 hidden text-slate-400"
                      />
                    </label>
                  </Button>
                  {fieldValue.file && (
                    <Dialog onOpenChange={handleOpenChange}>
                      <DialogTrigger>
                        <Button type="button">Edit</Button>
                      </DialogTrigger>
                      <DialogContent className="w-[90vw] max-w-[100vw]">
                        <PDFEditor
                          url={field.value as File}
                          annotations={annotations}
                          setAnnotations={setAnnotations}
                          setDateCollector={setDateCollector}
                          pdfLoading={pdfLoading}
                          setPdfLoading={setPdfLoading}
                          pdfIndex={index}
                          onSave={handleSave}
                          mode="create"
                        />
                      </DialogContent>
                    </Dialog>
                  )}
                </>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  );
}
