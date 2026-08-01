import { NextResponse } from "next/server";
import { productos } from "./productos.js";

export const GET = () => {
  return NextResponse.json(productos);
}

export const POST = () => {
    
}