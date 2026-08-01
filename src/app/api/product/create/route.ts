import { NextRequest, NextResponse } from "next/server";

export const POST = async (request: NextRequest, response: NextResponse) => {
    // const { username, password } = await request.json();
    // // Aquí iría la lógica para crear el usuario en la base de datos
    // console.log(`Creando usuario: ${username}`);
    // return new Response(JSON.stringify({ message: 'Usuario creado exitosamente' }), { status: 201 });
    return new Response(JSON.stringify({ message: 'Funcionalidad de creación de producto no implementada aún' }), { status: 501 });
}