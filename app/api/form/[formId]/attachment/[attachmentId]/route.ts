import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { formId: string; attachmentId: string } },
  res: NextResponse
) {
  try {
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

    const file = form.fields.flatMap((field) =>
      field.attachments.filter(
        (attachment) => attachment.key === params.attachmentId
      )
    );

    if (file.length === 0) {
      return NextResponse.json({ error: "Attachment not found" }, { status: 404 });
    }

    const del = await db.attachment.deleteMany({
      where: {
        key: params.attachmentId,
      },
    });
    return NextResponse.json(del);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
