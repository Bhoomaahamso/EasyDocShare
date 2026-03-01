import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { DataTable2 } from "../data-table2";
import { popup } from "../columns";
import type { DocumentWithFields } from "@/lib/types";

interface CommentsDialogProps {
  res: DocumentWithFields | null;
  popupData: any[];
  data: any[];
  selected: number;
  setSelected: (i: number) => void;
  comments: string[];
  comment: string;
  setComment: (val: string) => void;
  setComments: (fn: (prev: string[]) => string[]) => void;
  onSubmit: () => void;
}

export function CommentsDialog({
  res,
  popupData,
  data,
  selected,
  setSelected,
  comments,
  comment,
  setComment,
  setComments,
  onSubmit,
}: CommentsDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive">Request Changes</Button>
      </DialogTrigger>

      <DialogContent className="min-w-[800px] p-8">
        <div className="flex gap-x-8">
          <div>
            <h3 className="text-xl font-medium">Request Changes from:</h3>
            <h1 className="text-4xl font-bold">{res?.recipientName}</h1>
            <h5 className="text-xl font-semibold">{res?.to}</h5>
            {data.length > 0 && (
              <DataTable2
                columns={popup}
                data={popupData}
                selected={selected}
                comments={comments}
                setSelected={setSelected}
                setComment={setComment}
              />
            )}
          </div>
          <div className="flex-grow">
            <h2 className="text-xl font-medium">
              {res?.fields[selected]?.name}
            </h2>
            <div>
              {res?.fields[selected]?.attachments.map((val: any) => (
                <p key={val.id} className="text-sm font-medium">
                  {val.name}
                </p>
              ))}
            </div>
            <h2 className="text-xl font-medium mt-4">Add Comments</h2>
            <div>
              <Textarea
                className="w-full h-[200px]"
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setComments((prevComments: string[]) => {
                    const updated = [...prevComments];
                    updated[selected] = e.target.value;
                    return updated;
                  });
                }}
              />
            </div>
          </div>
        </div>
        <DialogFooter className="flex !justify-center mt-4">
          <Button onClick={onSubmit} type="submit">
            Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
