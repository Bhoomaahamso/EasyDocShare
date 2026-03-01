"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PlusCircle, Menu } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/create", label: "Create Request", icon: PlusCircle },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 px-3">
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-brand-100 text-brand-700"
                : "text-slate-600 hover:bg-surface-muted hover:text-slate-900"
            )}
          >
            <item.icon size={20} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-surface-border bg-white z-30">
      <div className="flex h-16 items-center px-6">
        <Logo size="md" />
      </div>
      <Separator />
      <div className="flex-1 py-4">
        <NavLinks />
      </div>
      <Separator />
      <div className="flex items-center gap-3 px-6 py-4">
        <UserButton afterSignOutUrl="/sign-in" />
        <span className="text-sm text-slate-500">Account</span>
      </div>
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header className="flex md:hidden items-center justify-between h-14 px-4 border-b border-surface-border bg-white sticky top-0 z-30">
      <Logo size="sm" />
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            <Menu size={20} />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex h-14 items-center px-6">
            <Logo size="md" />
          </div>
          <Separator />
          <div className="py-4">
            <NavLinks />
          </div>
          <Separator />
          <div className="flex items-center gap-3 px-6 py-4">
            <UserButton afterSignOutUrl="/sign-in" />
            <span className="text-sm text-slate-500">Account</span>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
