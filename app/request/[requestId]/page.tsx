"use client";
import { Button } from "@/components/ui/button";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import type { DocumentWithFields } from "@/lib/types";
import { downloadFilesAsZip } from "@/lib/download";
import { StatusHeader } from "./_components/StatusHeader";
import { CommentsDialog } from "./_components/CommentsDialog";

export default function Page({ params }: { params: { requestId: string } }) {
  const [data, setData] = useState<any[]>([]);
  const [popupData, setPopupData] = useState<any[]>([]);
  const [res, setRes] = useState<DocumentWithFields | null>(null);
  const [title, setTitle] = useState("");
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState<
    "Completed" | "In Progress" | "Not Started"
  >("Not Started");
  const [comments, setComments] = useState<string[]>([]);
  const [comment, setComment] = useState("");

  const { userId } = useAuth();
  if (!userId) redirect("/sign-up");

  function bytesToKB(bytes: number) {
    const kb = Math.round(bytes / 1024);
    return kb + " KB";
  }

  const getData = async () => {
    const response = await axios.get(`/api/form/${params.requestId}`);
    const recipient = response.data.to;
    setRes(response.data);
    setTitle(response.data.title);

    function transformArray(arr: any[]) {
      return arr.map((item: any) => ({
        index: "",
        item: item.name,
        recipient: recipient,
        size: bytesToKB(item.size),
        url: item.url,
      }));
    }

    const pd = response.data.fields.map((f: any) => ({
      item: f.name,
      required: f.required,
      attachment: f.attachments.length > 0,
    }));
    setPopupData(pd);
    setComments(Array(pd.length).fill(""));

    const tableData = response.data.fields.flatMap((f: any, i: number) => {
      const a = transformArray(f.attachments);
      return [
        { index: `${i + 1}.`, item: f.name, recipient: "", size: "" },
        ...a,
      ];
    });

    let req = 0,
      total = 0;
    response.data.fields.forEach((field: any) => {
      if (field.required) total += 1;
      if (field.required && field.attachments.length > 0) req += 1;
    });
    setStatus(
      req === total ? "Completed" : req === 0 ? "Not Started" : "In Progress"
    );
    setData(tableData);
  };

  const handleSubmit = async () => {
    try {
      if (comments.every((x) => x.length === 0)) return;
      const payload: Array<{ id: string; comment: string }> = [];
      comments.forEach((c: string, index: number) => {
        if (c.length > 0) {
          payload.push({
            id: res?.fields[index]?.id ?? "",
            comment: c,
          });
        }
      });
      await axios.patch(`/api/form/${res?.id}/comments`, payload);
      toast.success("Comments sent successfully");
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const att = data.filter((v: any) => v.url);

  return (
    <div>
      <StatusHeader title={title} status={status} res={res} />
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between mb-4">
            <CommentsDialog
              res={res}
              popupData={popupData}
              data={data}
              selected={selected}
              setSelected={setSelected}
              comments={comments}
              comment={comment}
              setComment={setComment}
              setComments={setComments}
              onSubmit={handleSubmit}
            />
            <Button
              variant="outline"
              onClick={() => downloadFilesAsZip(att, title)}
            >
              Download All <Download className="ml-1 w-4" />
            </Button>
          </div>
          <div className="overflow-x-auto">
            {data.length > 0 && <DataTable columns={columns} data={data} />}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
