"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export type TableData = {
  id: string;
  title: string;
  recipient: string;
  requester: string;
  progress: number;
  updatedAt: string;
};

function StatusBadge({ progress }: { progress: number }) {
  if (progress === 100) {
    return (
      <Badge className="bg-status-success-bg text-status-success border-0 font-medium">
        Completed
      </Badge>
    );
  }
  if (progress > 0) {
    return (
      <Badge className="bg-status-warning-bg text-status-warning border-0 font-medium">
        In Progress
      </Badge>
    );
  }
  return (
    <Badge className="bg-status-danger-bg text-status-danger border-0 font-medium">
      Not Started
    </Badge>
  );
}

export const columns: ColumnDef<TableData>[] = [
  { accessorKey: "title", header: "Title" },
  { accessorKey: "recipient", header: "Recipient" },
  { accessorKey: "updatedAt", header: "Updated" },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge progress={row.original.progress} />,
  },
  {
    accessorKey: "progress",
    header: "Progress",
    cell: ({ row }) => {
      const progress = row.original.progress;
      return (
        <div className="w-[120px]">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-500">{progress}%</span>
          </div>
          <Progress
            className="h-2"
            value={progress}
          />
        </div>
      );
    },
  },
];
