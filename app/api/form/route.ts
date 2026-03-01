import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/email/sendMail";
import { utapi } from "@/lib/uploadthing";

export async function POST(req: NextRequest, res: NextResponse) {
  try {
    const formData = await req.formData();

    const code = Math.floor(Math.random() * 900000) + 100000;

    const files: Record<string, FormDataEntryValue> = {};
    const otherData = JSON.parse(formData.get("userInfo") as string);
    formData.delete("userInfo");

    for (const [key, value] of formData.entries()) {
      if (value !== "undefined") files[key] = value;
    }

    const uploadedFiles = await utapi.uploadFiles(
      Object.values(files) as File[]
    );

    const fileMap: Record<number, { docName?: string; docKey?: string; docUrl?: string }> = {};
    Object.keys(files).forEach((key: string, index: number) => {
      const match = key.match(/\[(\d+)]$/);
      if (match) {
        const fieldIndex = parseInt(match[1], 10);
        fileMap[fieldIndex] = {
          docName: uploadedFiles[index]?.data?.name,
          docKey: uploadedFiles[index]?.data?.key,
          docUrl: uploadedFiles[index]?.data?.url,
        };
      }
    });

    const dynamicFields = otherData.dynamicFields as any[];

    const fieldsData = dynamicFields.map((field: any, index: number) => ({
      name: field.name,
      type: field.type,
      description: field.description,
      required: field.required,
      ...(fileMap[index] || {}),
      attachments: {
        createMany: {
          data: (field.annotations || []).map((annotation: any) => ({
            annotationType: annotation.annotationType,
            left: annotation.left,
            top: annotation.top,
            width: annotation.width,
            height: annotation.height,
            value: annotation.value,
            imageType: annotation.imageType,
            page: annotation.page,
            role: annotation.role,
          })),
        },
      },
    }));

    const form = await db.document.create({
      data: {
        userId: otherData.userId,
        userName: otherData.userName,
        title: otherData.title,
        from: otherData.sender,
        to: otherData.email,
        recipientName: otherData.rname,
        message: otherData?.message,
        code: code,
        fields: {
          create: fieldsData,
        },
      },
      include: {
        fields: {
          include: {
            attachments: true,
          },
        },
      },
    });

    await sendMail({
      from: `system@demomailtrap.com`,
      to: otherData.email,
      subject: otherData.title,
      category: "formCreated",
      data: {
        title: otherData.title,
        rname: otherData.rname,
        email: otherData.email,
        userName: otherData.userName,
        customMessage: otherData?.message,
        formPage: `${process.env.NEXT_PUBLIC_APP_URL}/form?f=${form.id}`,
        code: code,
      },
    });

    return NextResponse.json({ msg: "ran" });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
