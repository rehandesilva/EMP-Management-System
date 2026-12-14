import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function GET() {
  const conn = await connectToDatabase();
  return NextResponse.json({
    ok: true,
    mongodb: Boolean(conn),
    configured: Boolean(process.env.MONGODB_URI),
  });
}
