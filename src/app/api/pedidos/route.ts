import { pedidos} from "./pedidos"
import { NextResponse } from "next/server"

export const GET = () => {
  return NextResponse.json(pedidos);
}