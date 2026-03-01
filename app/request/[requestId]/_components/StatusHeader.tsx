import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { DocumentWithFields } from "@/lib/types";

interface StatusHeaderProps {
  title: string;
  status: "Completed" | "In Progress" | "Not Started";
  res: DocumentWithFields | null;
}

export function StatusHeader({ title, status, res }: StatusHeaderProps) {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {title || "Request Details"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View submitted documents and request changes
          </p>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-500">Status</span>
              <Badge
                className={`border-0 font-medium ${
                  status === "Completed"
                    ? "bg-status-success-bg text-status-success"
                    : status === "In Progress"
                    ? "bg-status-warning-bg text-status-warning"
                    : "bg-status-danger-bg text-status-danger"
                }`}
              >
                {status}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-slate-600">
              <div>
                <span className="text-slate-400">Submitted: </span>
                {res?.updatedAt && formatDate(res.updatedAt as Date)}
              </div>
              <div>
                <span className="text-slate-400">Owner: </span>
                {res?.userName}
              </div>
              <div>
                <span className="text-slate-400">Recipient: </span>
                {res?.recipientName}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
