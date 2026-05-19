# EasyDocShare

A lightweight document-request and e-signature app. Senders build a checklist of fields (signature, initials, date, text, file uploads), drop them onto a PDF, and send a secure request to a recipient. Recipients verify with a one-time code, fill in the document in their browser, and the sender can download the completed PDF and attachments.

> Think DocuSign-lite — built with Next.js 14, Clerk, Prisma/Postgres, UploadThing, and `pdf-lib` / `pdfjs-dist`.

## Features

- **Request builder** — drag-and-drop signature, initial, date, text, and file fields onto any PDF
- **OTP-protected recipient flow** — six-digit code emailed to the recipient before they can open the form
- **PDF annotation editor** — position fields per-page, resize, and preview the final document
- **Bulk download** — completed PDF plus any attached uploads, zipped via JSZip
- **Dashboard** — track request status (Not started / In progress / Completed) with per-field progress
- **Email notifications** — sent through Mailtrap / Nodemailer
- **Auth** — Clerk for sender accounts, custom OTP for recipients

## Tech Stack

| Layer        | Choice                                              |
| ------------ | --------------------------------------------------- |
| Framework    | Next.js 14 (App Router)                             |
| Auth         | Clerk (senders) + custom OTP (recipients)           |
| Database     | PostgreSQL via Prisma                               |
| File uploads | UploadThing                                         |
| PDF          | `pdf-lib` (manipulate) + `pdfjs-dist` (render)      |
| UI           | TailwindCSS + shadcn/ui + Radix primitives          |
| Forms        | React Hook Form + Zod                               |
| Email        | Nodemailer via Mailtrap                             |

## Getting Started

### 1. Install

```bash
npm install
```

### 2. Environment

Create a `.env` in the project root:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/easydocshare"

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# UploadThing
UPLOADTHING_SECRET=
UPLOADTHING_APP_ID=

# Mail (Mailtrap)
MAILTRAP_USER=
MAILTRAP_PASS=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3003
```

### 3. Database

```bash
npx prisma migrate dev
npx prisma generate
```

### 4. Run

```bash
npm run dev
```

App runs on [http://localhost:3003](http://localhost:3003).

## Scripts

| Command         | What it does                  |
| --------------- | ----------------------------- |
| `npm run dev`   | Start dev server on port 3003 |
| `npm run build` | Production build              |
| `npm run start` | Run the production build      |
| `npm run lint`  | ESLint                        |

## Project Structure

```
app/
  (dashboard)/        Sender dashboard (Clerk-gated)
  create/             Build a new document request
  form/               Recipient OTP gate + form filler
    [formId]/         The actual form page
  request/[requestId] Shareable request link
  sign-in, sign-up    Clerk auth pages
  api/
    auth/             Recipient OTP verify
    form/             CRUD + comments + attachments
    mail/             Sends request email
    uploadthing/      File upload route
    user/[userId]/    Sender's requests
components/
  brand/              Logo
  elements/PDFEditor  Field placement on PDFs
  layout/             Sidebar, AppShell
  ui/                 shadcn primitives
hooks/                usePDFRenderer, useAnnotationDrag
lib/
  schemas.ts          Zod schemas (formSchema, dynamicFieldsSchema)
  types.ts            Shared types
  download.ts         JSZip helpers
prisma/
  schema.prisma       Document / Field / Attachment
```

## Data Model

- **Document** — a single request (sender, recipient, message, OTP `code`)
- **Field** — one item on the checklist (signature, date, text, file…)
- **Attachment** — recipient's response per field (positioned annotation + uploaded file)

See [`prisma/schema.prisma`](prisma/schema.prisma).

## Conventions

- Brand colour is `brand-600` (indigo `#4f46e5`); design tokens live in [`tailwind.config.ts`](tailwind.config.ts).
- The recipient form page deliberately omits the Zod resolver — data comes from the API, not user-typed input.
- Route groups: `(dashboard)` for sender pages wrapped in `AppShell`; recipient-facing routes use standalone layouts.
- Page-specific components live in `_components/` next to the page that uses them.

## License

Private project — not currently licensed for redistribution.
