"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TableData, columns } from "./columns";
import { DataTable } from "./data-table";
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { Attachment, Field } from "@prisma/client";
import { toast } from "sonner";
import {
  PlusCircle,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

export default function Home() {
  const { userId } = useAuth();
  const [data, setData] = useState<TableData[]>([]);
  const [loading, setLoading] = useState(true);

  if (!userId) redirect("/sign-up");

  const getData = async () => {
    try {
      const res = await axios.get(`/api/user/${userId}`);
      const values = res.data.form.map((f: any) => {
        let req = 0,
          total = 0;

        f.fields.forEach((field: Field & { attachments: Attachment[] }) => {
          if (field.required) total += 1;
          if (field.required && field.attachments.length > 0) req += 1;
        });
        return {
          id: f.id,
          title: f.title,
          recipient: f.recipientName,
          requester: f.userName,
          updatedAt: formatDate(f.updatedAt),
          progress: total > 0 ? Math.round((req / total) * 100) : 0,
        };
      });
      setData(values);
    } catch (error) {
      toast.error("Failed to load your requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const completed = data.filter((d) => d.progress === 100).length;
  const inProgress = data.filter(
    (d) => d.progress > 0 && d.progress < 100
  ).length;
  const notStarted = data.filter((d) => d.progress === 0).length;

  const stats = [
    {
      label: "Total Requests",
      value: data.length,
      icon: FileText,
      color: "text-slate-600",
      bg: "bg-slate-50",
    },
    {
      label: "Completed",
      value: completed,
      icon: CheckCircle2,
      color: "text-status-success",
      bg: "bg-status-success-bg",
    },
    {
      label: "In Progress",
      value: inProgress,
      icon: Clock,
      color: "text-status-warning",
      bg: "bg-status-warning-bg",
    },
    {
      label: "Not Started",
      value: notStarted,
      icon: AlertCircle,
      color: "text-status-danger",
      bg: "bg-status-danger-bg",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track and manage your document requests
          </p>
        </div>
        <Link href="/create">
          <Button variant="brand">
            <PlusCircle size={18} className="mr-2" />
            Create Request
          </Button>
        </Link>
      </div>

      {/* Stats cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="h-4 w-24 mb-3" />
                <Skeleton className="h-8 w-12" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <div className={`rounded-lg p-2 ${stat.bg}`}>
                    <stat.icon size={18} className={stat.color} />
                  </div>
                </div>
                <p className="text-2xl font-bold mt-2 text-slate-900">
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Data table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">All Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-[200px]" />
                  <Skeleton className="h-4 w-[150px]" />
                  <Skeleton className="h-4 w-[100px]" />
                  <Skeleton className="h-4 w-[80px]" />
                </div>
              ))}
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-16">
              <FileText size={48} className="mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-700 mb-1">
                No requests yet
              </h3>
              <p className="text-sm text-slate-400 mb-6">
                Create your first document request to get started
              </p>
              <Link href="/create">
                <Button variant="brand">
                  <PlusCircle size={18} className="mr-2" />
                  Create Request
                </Button>
              </Link>
            </div>
          ) : (
            <DataTable columns={columns} data={data} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
