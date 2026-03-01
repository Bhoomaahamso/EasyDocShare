import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, res: NextResponse) {
  try {
    const param = req.nextUrl.searchParams.get("f");
    const data = await req.json();

    if (!param || !data.code) {
      return NextResponse.json({ error: "Incomplete Data" }, { status: 400 });
    }

    const form = await db.document.findFirst({
      where: {
        id: param,
        code: parseInt(data.code)
      }
    });

    if (form === null) {
      return NextResponse.json({ error: "Wrong Code" }, { status: 401 });
    }

    return NextResponse.json({ form });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
