import { CircleX } from "lucide-react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import {
  generateUploadDropzone,
} from "@uploadthing/react";
import { toast } from "sonner";

const UploadDropzone = generateUploadDropzone<OurFileRouter>();

interface FileUploadZoneProps {
  attachments: any[];
  onUploadComplete: (res: any[]) => void;
  onDelete: (key: string) => void;
}

export function FileUploadZone({
  attachments,
  onUploadComplete,
  onDelete,
}: FileUploadZoneProps) {
  return (
    <>
      <UploadDropzone
        className="h-[400px] cursor-pointer"
        endpoint="imageUploader"
        onClientUploadComplete={(res) => onUploadComplete(res)}
        onUploadError={(error: Error) => {
          toast.error(`Upload error: ${error.message}`);
        }}
      />
      <div className="mt-8">
        {attachments?.map((file: any) => (
          <div
            key={file.key}
            className="flex items-center text-sm gap-x-4 mb-1"
          >
            <p>{file.name}</p>
            <span>
              <CircleX
                color="#b61a1a"
                size={20}
                className="cursor-pointer"
                onClick={() => onDelete(file.key)}
              />
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
