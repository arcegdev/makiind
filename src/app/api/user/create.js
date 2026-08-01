export const POST = async (request) => {
    const { username, password } = await request.json();
    // Aquí iría la lógica para crear el usuario en la base de datos
    console.log(`Creando usuario: ${username}`);
    return new Response(JSON.stringify({ message: 'Usuario creado exitosamente' }), { status: 201 });
}