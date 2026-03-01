import { sendMail } from "@/email/sendMail";
import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { formId: string; fieldId: string } },
  res: NextResponse
) {
  try {
    const data = await req.json();
    const form = await db.document.findFirst({
      where: {
        id: params.formId,
      },
      include: {
        fields: {
          include: {
            attachments: true,
          },
        },
      },
    });
    if (!form) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    await Promise.all(data.map(async (element: { id: string; comment: string }) => {
      await db.field.update({
        where: {
          id: element.id,
        },
        data: {
          comment: element.comment,
        },
      });
    }));

    await sendMail({
      from: `system@demomailtrap.com`,
      to: form.to,
      subject: form.title,
      category: 'formChanges',
      data: {
        title: form.title,
        name: form.recipientName,
        rname: form.userName,
        email: form.from,
        formPage: `${process.env.NEXT_PUBLIC_APP_URL}/form?f=${form.id}`,
        code: form.code
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
