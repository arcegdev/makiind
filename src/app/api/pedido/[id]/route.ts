import { NextResponse } from "next/server";
import { pedidos } from "../../pedidos/pedidos";

export const GET = (req, content) => {
  const { id } = content.params;
  const pedido = pedidos.find((p) => p.id === parseInt(id));
  return NextResponse.json(pedido);
};