import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { EmployeeModel } from "@/models/Employee";

export async function GET() {
  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { ok: false, mongodb: false, error: "MongoDB unavailable" },
      { status: 503 }
    );
  }

  const employees = await EmployeeModel.find({}, { _id: 0 })
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ ok: true, mongodb: true, data: employees });
}

export async function POST(req: NextRequest) {
  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { ok: false, mongodb: false, error: "MongoDB unavailable" },
      { status: 503 }
    );
  }

  const body = await req.json();
  const items = Array.isArray(body) ? body : [body];

  for (const emp of items) {
    await EmployeeModel.findOneAndUpdate(
      { id: emp.id },
      { $set: emp },
      { upsert: true, new: true }
    );
  }

  return NextResponse.json({ ok: true, mongodb: true, count: items.length });
}

export async function DELETE(req: NextRequest) {
  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { ok: false, mongodb: false, error: "MongoDB unavailable" },
      { status: 503 }
    );
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "Missing id" }, { status: 400 });
  }

  await EmployeeModel.deleteOne({ id });
  return NextResponse.json({ ok: true, mongodb: true });
}
