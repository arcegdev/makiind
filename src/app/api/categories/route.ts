import { NextResponse } from "next/server";
import { categorias } from "./categorias.js";

export const GET = () => {
  return NextResponse.json(categorias);
};