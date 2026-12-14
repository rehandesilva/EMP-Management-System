import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { AttendanceModel } from "@/models/Attendance";

export async function GET(req: NextRequest) {
  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { ok: false, mongodb: false, error: "MongoDB unavailable" },
      { status: 503 }
    );
  }

  const date = req.nextUrl.searchParams.get("date");
  const month = req.nextUrl.searchParams.get("month");

  const filter: Record<string, unknown> = {};
  if (date) {
    filter.date = date;
  } else if (month) {
    filter.date = { $regex: `^${month}` };
  }

  const records = await AttendanceModel.find(filter, { _id: 0 }).lean();
  return NextResponse.json({ ok: true, mongodb: true, data: records });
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
  const records = Array.isArray(body) ? body : [body];

  for (const rec of records) {
    await AttendanceModel.findOneAndUpdate(
      { employeeId: rec.employeeId, date: rec.date },
      { $set: rec },
      { upsert: true, new: true }
    );
  }

  return NextResponse.json({ ok: true, mongodb: true, count: records.length });
}
