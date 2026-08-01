import { NextResponse } from "next/server";
import { productos } from "../../products/productos.js";

export const GET = async(req, content) => {
    const { id } = content.params;
    const producto = productos.find(p => p.id === parseInt(id));
    return NextResponse.json(producto);
}