import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { SalaryModel } from "@/models/Salary";

export async function GET(req: NextRequest) {
  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { ok: false, mongodb: false, error: "MongoDB unavailable" },
      { status: 503 }
    );
  }

  const month = req.nextUrl.searchParams.get("month");
  const filter = month ? { month } : {};

  const salaries = await SalaryModel.find(filter, { _id: 0 })
    .sort({ generatedAt: -1 })
    .lean();
  return NextResponse.json({ ok: true, mongodb: true, data: salaries });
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

  for (const sal of records) {
    await SalaryModel.findOneAndUpdate(
      { employeeId: sal.employeeId, month: sal.month },
      { $set: sal },
      { upsert: true, new: true }
    );
  }

  return NextResponse.json({ ok: true, mongodb: true, count: records.length });
}

export async function PATCH(req: NextRequest) {
  const conn = await connectToDatabase();
  if (!conn) {
    return NextResponse.json(
      { ok: false, mongodb: false, error: "MongoDB unavailable" },
      { status: 503 }
    );
  }

  const { id, status, paidAt } = await req.json();
  if (!id || !status) {
    return NextResponse.json(
      { ok: false, error: "Missing id or status" },
      { status: 400 }
    );
  }

  await SalaryModel.findOneAndUpdate(
    { id },
    { $set: { status, paidAt: paidAt || "" } }
  );

  return NextResponse.json({ ok: true, mongodb: true });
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

  await SalaryModel.deleteOne({ id });
  return NextResponse.json({ ok: true, mongodb: true });
}
