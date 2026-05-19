import { FileCheck2, ShieldCheck, MousePointerClick, Mail } from "lucide-react";
import Link from "next/link";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const highlights = [
  {
    icon: MousePointerClick,
    title: "Drag-and-drop fields",
    body: "Place signatures, dates, and uploads anywhere on your PDF.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by default",
    body: "Recipients verify with a one-time code before they ever see your document.",
  },
  {
    icon: Mail,
    title: "One link, done",
    body: "Send a request, get back a signed PDF and every attachment — zipped.",
  },
];

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-surface">
      {/* Brand panel (desktop) */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white p-12">
        {/* Decorative blobs */}
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-brand-400/30 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-2.5 w-fit">
          <div className="rounded-lg bg-white/15 backdrop-blur p-2">
            <FileCheck2 size={22} />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            EasyDocShare
          </span>
        </Link>

        <div className="relative space-y-8">
          <div>
            <h1 className="text-3xl xl:text-4xl font-bold leading-tight">
              Document requests <br /> that just get signed.
            </h1>
            <p className="mt-3 text-brand-100 max-w-md">
              Build a checklist, drop fields on a PDF, send it off. Your
              recipient fills it in their browser — no account, no installs.
            </p>
          </div>

          <ul className="space-y-5 max-w-md">
            {highlights.map((h) => (
              <li key={h.title} className="flex items-start gap-3">
                <div className="rounded-md bg-white/15 backdrop-blur p-2 shrink-0">
                  <h.icon size={18} />
                </div>
                <div>
                  <p className="font-medium">{h.title}</p>
                  <p className="text-sm text-brand-100">{h.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-brand-200">
          © {new Date().getFullYear()} EasyDocShare
        </p>
      </aside>

      {/* Auth panel */}
      <main className="flex flex-col">
        {/* Mobile brand bar */}
        <div className="lg:hidden flex items-center justify-between p-5 border-b border-surface-border bg-white">
          <Link href="/" className="flex items-center gap-2">
            <div className="rounded-md bg-brand-600 p-1.5 text-white">
              <FileCheck2 size={18} />
            </div>
            <span className="font-semibold text-slate-900">EasyDocShare</span>
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <div className="mb-8 text-center lg:text-left">
              <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
              <p className="text-sm text-slate-500 mt-1.5">{subtitle}</p>
            </div>
            <div className="flex justify-center lg:justify-start">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Shared Clerk appearance: strips the default header (which shows the Clerk app
// name "Pigeon") and aligns the card with our brand tokens.
export const clerkAppearance = {
  elements: {
    rootBox: "w-full",
    card: "shadow-none border border-surface-border rounded-xl bg-white w-full",
    header: "hidden",
    headerTitle: "hidden",
    headerSubtitle: "hidden",
    socialButtonsBlockButton:
      "border-surface-border hover:bg-surface-muted text-slate-700",
    formButtonPrimary:
      "bg-brand-600 hover:bg-brand-700 text-sm normal-case shadow-none",
    footer: "bg-transparent",
    footerAction: "text-slate-500",
    footerActionLink: "text-brand-600 hover:text-brand-700 font-medium",
    formFieldInput:
      "border-surface-border focus:border-brand-500 focus:ring-brand-500",
    formFieldLabel: "text-slate-700",
    dividerLine: "bg-surface-border",
    dividerText: "text-slate-400",
    identityPreviewEditButton: "text-brand-600",
  },
  variables: {
    colorPrimary: "#4f46e5",
    colorText: "#0f172a",
    colorTextSecondary: "#64748b",
    colorBackground: "#ffffff",
    colorInputBackground: "#ffffff",
    colorInputText: "#0f172a",
    borderRadius: "0.5rem",
    fontFamily: "inherit",
  },
} as const;
