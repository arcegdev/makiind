import { NextResponse } from "next/server";


export function POST() {
  return NextResponse.json({ message: "Upload endpoint" });
}3