import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: { formId: string } },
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

    return NextResponse.json({ ...form });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, res: NextResponse) {
  try {
    const data = await req.json();

    const files = data.files.map((item: any) => ({
      name: item.name,
      size: item.size,
      key: item.key,
      url: item.url,
      type: item.type,
      fieldId: data.form.id,
    }));

    const a = await db.attachment.createMany({
      data: files,
    });

    return NextResponse.json({ success: true, count: a.count });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
