import React from "react";
import { Button } from "@/components/ui/button";

interface PDFToolbarProps {
  mode: "create" | "fill";
  isPreview: boolean;
  onPrev: () => void;
  onNext: () => void;
  onAddText: (e: React.MouseEvent<HTMLButtonElement>, role: string) => void;
  onAddSign: (e: React.MouseEvent<HTMLButtonElement>, role: string) => void;
  onAddDate: (e: React.MouseEvent<HTMLButtonElement>, role: string) => void;
  onPreview: () => void;
  onBack: () => void;
  onSave: () => void;
}

export function PDFToolbar({
  mode,
  isPreview,
  onPrev,
  onNext,
  onAddText,
  onAddSign,
  onAddDate,
  onPreview,
  onBack,
  onSave,
}: PDFToolbarProps) {
  return (
    <div className="w-fit min-w-32 h-96 mx-8">
      <div className="flex flex-col gap-1">
        <Button onClick={onPrev} variant="outline" size="sm">
          Prev
        </Button>
        <Button onClick={onNext} variant="outline" size="sm">
          Next
        </Button>
      </div>

      <div className="flex flex-col gap-1 mt-4">
        <h1 className="text-sm font-semibold">Add Recipients Fields</h1>
        <Button onClick={(e) => onAddText(e, "user")} variant="outline" size="sm">
          Text
        </Button>
        <Button onClick={(e) => onAddSign(e, "user")} variant="outline" size="sm" className="bg-blue-500 text-white hover:bg-blue-600">
          Sign
        </Button>
        <Button onClick={(e) => onAddDate(e, "user")} variant="outline" size="sm" className="bg-green-500 text-white hover:bg-green-600">
          Date
        </Button>
      </div>

      {mode === "create" && (
        <div className="flex flex-col gap-1 mt-4">
          <h1 className="text-sm font-semibold">Add Annotations</h1>
          <Button onClick={(e) => onAddText(e, "creator")} variant="outline" size="sm">
            Text
          </Button>
          <Button onClick={(e) => onAddSign(e, "creator")} variant="outline" size="sm" className="bg-blue-500 text-white hover:bg-blue-600">
            Sign
          </Button>
          <Button onClick={(e) => onAddDate(e, "creator")} variant="outline" size="sm" className="bg-green-500 text-white hover:bg-green-600">
            Date
          </Button>
        </div>
      )}

      <div className="mt-4">
        {!isPreview ? (
          <Button onClick={onPreview} size="sm">
            Preview
          </Button>
        ) : (
          <div className="flex flex-col gap-1">
            <Button onClick={onBack} variant="outline" size="sm">
              Back
            </Button>
            <Button onClick={onSave} size="sm">
              Save
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
