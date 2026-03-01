"use client";

import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import axios from "axios";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { formSchema, dynamicFieldsSchema } from "@/lib/schemas";
import { FieldItem } from "./_components/FieldItem";
import { ChecklistSidebar } from "./_components/ChecklistSidebar";
import { RecipientDialog } from "./_components/RecipientDialog";

type FormValues = z.infer<typeof formSchema>;

function Page() {
  const [view, setView] = useState(false);
  const [open, setOpen] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [annotations, setAnnotations] = useState([]);
  const [dateCollector, setDateCollector] = useState<string[]>([]);
  const user = useUser();

  const hookform = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      rname: "",
      email: "",
      message: "",
      dynamicFields: [
        {
          name: "",
          description: "",
          required: true,
          file: undefined,
          type: "sign",
        },
      ],
    },
    mode: "onBlur",
    reValidateMode: "onBlur",
  });

  const { fields, append, remove, update } = useFieldArray({
    control: hookform.control,
    name: "dynamicFields",
  });

  const df: z.infer<typeof dynamicFieldsSchema> =
    hookform.watch("dynamicFields");
  const requireds = df.filter((v) => v.required).length;

  useEffect(() => {
    setView(true);
  }, []);
  if (!view) return;
  if (!user.user) return;

  const handleAppend = () => {
    append({
      name: "",
      description: "",
      required: true,
      file: undefined,
      type: "files",
      annotations: [],
    });
  };

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      const formData = new FormData();
      values.dynamicFields.forEach((value, index) => {
        if (value.file) {
          formData.append(`dynamicFields[${index}]`, value.file);
        }
      });

      formData.append(
        "userInfo",
        JSON.stringify({
          ...values,
          userId: user?.user?.id,
          userName: user.user?.fullName || user.user?.firstName,
          sender: user?.user?.primaryEmailAddress?.emailAddress,
        })
      );

      await axios.post("/api/form", formData);
      toast.success("Form sent successfully");
      setOpen(false);
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  function onErr(obj: any) {
    const messages: string[] = [];
    function traverse(obj: { [key: string]: any }) {
      for (const key in obj) {
        if (typeof obj[key] === "object" && obj[key] !== null) {
          traverse(obj[key]);
        } else if (key === "message") {
          messages.push(`${obj[key]}`);
        }
      }
    }
    traverse(obj);
    messages.forEach((i) => toast.error(i, { duration: 5000 }));
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      dateCollector.forEach((dateId) => {
        const dateInput = document.getElementById(dateId);
        if (dateInput) dateInput.remove();
      });
      setDateCollector([]);
    } else {
      setPdfLoading(true);
    }
  };

  const handleSave = (index: number, bytes: File) => {
    hookform.setValue(`dynamicFields.${index}.file`, bytes);
    hookform.setValue(`dynamicFields.${index}.annotations`, annotations);
    setAnnotations([]);
  };

  return (
    <>
      <Form {...hookform}>
        <form
          onSubmit={hookform.handleSubmit(onSubmit, onErr)}
          className="flex justify-center"
        >
          <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-6 w-full max-w-4xl">
            {/* create form */}
            <div className="bg-white w-full rounded-lg border border-surface-border shadow-sm p-6">
              <h1 className="text-xl font-semibold text-slate-900">
                Create New Request
              </h1>

              <FormField
                control={hookform.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="my-4">
                    <FormLabel className="text-slate-400">
                      Request Title
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="!mt-0 text-slate-400"
                        placeholder="Title"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <h2 className="font-medium mb-2">Add Items to Checklist</h2>

              <div className="h-fit max-h-[350px] overflow-y-auto scrollbar-width-thin -webkit-scrollbar-none relative">
                {fields.map((ff, index) => (
                  <FieldItem
                    key={ff.id}
                    index={index}
                    form={hookform}
                    fieldValue={df[index]}
                    onRemove={() => remove(index)}
                    onUpdate={(i, data) => update(i, data)}
                    annotations={annotations}
                    setAnnotations={setAnnotations as any}
                    dateCollector={dateCollector}
                    setDateCollector={setDateCollector}
                    pdfLoading={pdfLoading}
                    setPdfLoading={setPdfLoading}
                    handleOpenChange={handleOpenChange}
                    handleSave={handleSave}
                  />
                ))}
              </div>
            </div>

            <ChecklistSidebar items={df} requireds={requireds} />

            {/* add item button */}
            <Button
              className="bg-brand-600 hover:bg-brand-700 w-fit ml-8"
              type="button"
              onClick={handleAppend}
            >
              Add Item +
            </Button>

            {/* continue / send dialog */}
            <div className="text-center">
              <Button
                variant="outline"
                type="button"
                onClick={async () => {
                  const res = await hookform?.trigger(["title"]);
                  if (res) setOpen(true);
                }}
              >
                Continue
              </Button>
              <RecipientDialog
                open={open}
                onOpenChange={setOpen}
                form={hookform}
                onSubmit={hookform.handleSubmit(onSubmit, onErr) as any}
                submitting={submitting}
              />
            </div>
          </div>
        </form>
      </Form>
    </>
  );
}
export default Page;
