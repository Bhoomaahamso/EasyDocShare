import { Check, MessageCircleWarning } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { FieldWithAttachments } from "@/lib/types";

interface FormChecklistProps {
  fields: (FieldWithAttachments & { file?: File })[];
  selected: number;
  done: number;
  requireds: number;
  onSelect: (index: number) => void;
}

export function FormChecklist({
  fields,
  selected,
  done,
  requireds,
  onSelect,
}: FormChecklistProps) {
  return (
    <div className="bg-white w-full md:w-60 rounded-lg border border-surface-border shadow-sm">
      <h1 className="text-xl font-medium pl-4 my-4">Checklist</h1>
      <h3 className="text-base font-medium pl-4 my-4">
        ({done}/{requireds} Required Item{requireds !== 1 && "s"})
      </h3>
      {fields?.map((val, i) => (
        <div
          key={val.id}
          className={`flex justify-between items-center px-4 py-4 hover:bg-surface-muted cursor-pointer ${
            i === selected ? "bg-surface-muted" : ""
          }`}
          onClick={() => onSelect(i)}
        >
          <span className="text-sm font-medium flex items-center">
            {i + 1}. {val.name}
            {val.attachments?.length > 0 && (
              <Check
                size={20}
                strokeWidth={1.5}
                className="text-green-500 ml-1"
              />
            )}
          </span>
          <div className="flex items-center gap-x-2">
            {!val.required && (
              <p className="text-brand-600 font-semibold bg-brand-100 rounded-full px-2 text-xs">
                Optional
              </p>
            )}
            {val.comment && (
              <Dialog>
                <DialogTrigger>
                  <MessageCircleWarning
                    size={28}
                    color="#f70202"
                    className="hover:bg-red-200 rounded-full cursor-pointer p-1"
                  />
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{val.comment}</DialogTitle>
                  </DialogHeader>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
