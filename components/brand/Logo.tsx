"use client";

import { FileCheck2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

export function Logo({ size = "md", showText = true, className }: LogoProps) {
  const iconSize = { sm: 20, md: 24, lg: 36 }[size];
  const textClass = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-3xl",
  }[size];

  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <div className="rounded-lg bg-brand-600 p-1.5 text-white">
        <FileCheck2 size={iconSize} />
      </div>
      {showText && (
        <span className={cn("font-bold text-slate-900", textClass)}>
          EasyDocShare
        </span>
      )}
    </Link>
  );
}
