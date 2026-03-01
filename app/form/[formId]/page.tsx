"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast } from "sonner";
import type { FieldWithAttachments, DocumentWithFields } from "@/lib/types";
import { Logo } from "@/components/brand/Logo";
import { FileUploadZone } from "./_components/FileUploadZone";
import { PDFFormFiller } from "./_components/PDFFormFiller";
import { FormChecklist } from "./_components/FormChecklist";

interface FormData extends DocumentWithFields {
  fields: (FieldWithAttachments & { file?: File })[];
}

function Page({ params }: { params: { formId: string } }) {
  const [view, setView] = useState(false);
  const [selected, setSelected] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [files, setFiles] = useState<any[]>([]);
  const [dateCollector, setDateCollector] = useState<string[]>([]);
  const [pdfLoading, setPdfLoading] = useState(false);

  const idd = params.formId;

  const hookform = useForm<FormData>({
    defaultValues: async () => {
      try {
        const res = await axios("/api/form/" + idd);
        const val = res.data as FormData;
        for (const field of val.fields) {
          if (field.type === "sign" && field.docUrl) {
            const response = await fetch(field.docUrl);
            const blob = await response.blob();
            const file = new File([blob], "downloaded.pdf", {
              type: "application/pdf",
            });
            (field as any).file = file;
          }
        }
        return val;
      } catch (error) {
        toast.error("Failed to load form data.");
        return {} as FormData;
      }
    },
  });

  useEffect(() => {
    setView(true);
  }, []);

  const deleteAttachment = async (id: string) => {
    await axios.delete(`/api/form/${idd}/attachment/${id}`);
    const currentFields = hookform.getValues().fields;
    if (currentFields?.[selected]) {
      const filtered = currentFields[selected].attachments.filter(
        (val: any) => val.key !== id
      );
      hookform.setValue(`fields.${selected}.attachments` as any, filtered);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      dateCollector.forEach((dateId: string) => {
        const dateInput = document.getElementById(dateId);
        if (dateInput) dateInput.remove();
      });
      setDateCollector([]);
    }
  };

  if (!view) return null;

  const df = hookform.watch("fields") as
    | (FieldWithAttachments & { file?: File })[]
    | undefined;
  const requireds = df?.filter((v) => v.required).length ?? 0;
  const done =
    df?.filter((v) => v.required && v.attachments?.length > 0).length ?? 0;

  async function onSubmit(values: FormData) {
    try {
      setSubmitted(true);
      await axios.post("/api/mail", { id: values.id });
      toast.success("Form submitted successfully.");
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setSubmitted(false);
    }
  }

  function onErr() {
    toast.error("Please complete all required fields.");
  }

  const handleUploadComplete = async (res: any[]) => {
    try {
      const currentAttachments =
        hookform.getValues().fields?.[selected]?.attachments || [];
      hookform.setValue(`fields.${selected}.attachments` as any, [
        ...currentAttachments,
        ...res,
      ]);
      setFiles([...files, ...res]);
      await axios.patch("/api/form/" + idd, {
        files: res,
        form: hookform.getValues().fields[selected],
      });
    } catch (error) {
      toast.error("Upload failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="h-14 flex items-center px-6 border-b border-surface-border bg-white">
        <Logo size="sm" />
      </header>
      <form
        onSubmit={hookform.handleSubmit(onSubmit, onErr)}
        className="flex p-4 md:p-6 justify-center"
      >
        <div className="grid grid-cols-1 md:grid-cols-[3fr_1fr] md:grid-rows-[9fr_1fr] gap-6 w-full max-w-5xl">
          <div className="flex flex-col p-6 bg-white rounded-lg border border-surface-border shadow-sm">
            <div>
              <h1 className="text-lg font-medium pl-4">
                {selected + 1 + ". "}
                {df?.[selected]?.name}
              </h1>
              <h3 className="text-base font-medium pl-4">
                {df?.[selected]?.description}
              </h3>
            </div>
            {df?.[selected]?.type === "files" ? (
              <FileUploadZone
                attachments={df?.[selected]?.attachments}
                onUploadComplete={handleUploadComplete}
                onDelete={deleteAttachment}
              />
            ) : (
              <PDFFormFiller
                file={df?.[selected]?.file as File}
                attachments={df?.[selected]?.attachments as any[]}
                onAnnotationsChange={(arr: any) =>
                  hookform.setValue(
                    `fields.${selected}.attachments` as any,
                    arr
                  )
                }
                pdfLoading={pdfLoading}
                setPdfLoading={setPdfLoading}
                pdfIndex={selected}
                setDateCollector={setDateCollector}
                onOpenChange={handleOpenChange}
              />
            )}
          </div>

          <FormChecklist
            fields={df || []}
            selected={selected}
            done={done}
            requireds={requireds}
            onSelect={setSelected}
          />

          <div className="col-start-1 md:col-start-2 text-center">
            <Button
              className="bg-brand-600 hover:bg-brand-700"
              type="submit"
              disabled={submitted}
            >
              {submitted ? "Submitting..." : "Continue"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
export default Page;
