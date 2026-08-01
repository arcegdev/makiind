import { NextResponse } from "next/server";
import { subcategorias } from "./subcategorias.js";
export const GET = () => {
  return NextResponse.json(subcategorias);
}