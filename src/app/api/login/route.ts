import { NextResponse } from "next/server";

export const POST = async (request: Request) => {
 const requestBody = await request.json();
 console.log('req:', requestBody.username)
 console.log('req:', requestBody.password)
 return NextResponse.json(
      { message: "Login successful", token: "fake-jwt-token", role: "admin" },
      { status: 200 }
    );
  // console.log('requestBody: ', requestBody);
  // return NextResponse.json({ message: 'Login successful', token: 'fake-jwt-token', role: 'admin' }, { status: 200 });
  // const { username, password } = await request.json();
  // // Aquí iría la lógica para autenticar al usuario, por ejemplo, verificando en una base de datos.
  // if (username === 'admin' && password === 'password') {
  //     return NextResponse.json({ message: 'Login successful', token: 'fake-jwt-token', role: 'admin' }, { status: 200 });
  // }
  // return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
};
