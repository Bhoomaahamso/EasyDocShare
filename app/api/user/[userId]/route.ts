import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: { userId: string } },
  res: NextResponse
) {
  try {
    if (!params.userId) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const form = await db.document.findMany({
      where: {
        userId: params.userId,
      },
      include: {
        fields: {
          include: {
            attachments: true,
          },
        },
      },
    });

    return NextResponse.json({ form });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
