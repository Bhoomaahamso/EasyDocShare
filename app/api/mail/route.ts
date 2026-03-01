import { sendMail } from "@/email/sendMail";
import db from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    if (!data.id) {
      return NextResponse.json({ error: "Incomplete Data" }, { status: 400 });
    }

    const doc = await db.document.findFirst({
      where: {
        id: data.id,
      },
    });
    if (!doc) {
      return NextResponse.json({ error: "Document Not Found" }, { status: 404 });
    }


    try {
      await sendMail({
        from: `system@demomailtrap.com`,
        to: doc.from,
        subject: `${doc.title} submitted`,
        category: 'formSubmitted',
        data: {
          title: doc.title,
          rname: doc.recipientName,
          email: doc.to,
          userName: doc.userName,
          requestPage: `${process.env.NEXT_PUBLIC_APP_URL}/request/${doc.id}`,
        },
      });
    } catch (emailError) {
      console.error("[POST /api/mail] Email failed:", emailError);
    }

    return NextResponse.json({ msg: "Document Sent" }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/mail] ERROR:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
