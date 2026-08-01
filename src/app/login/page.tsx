'use client';
import axios from "axios";
import Link from "next/link";
import React, { useState } from "react";
import { themeColors } from '@/utils/theme';

export default function page() {
  const theme = themeColors;
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [isSignIn, setIsSignIn] = useState(true);

  const signUp = () => {
    axios.post('http://localhost:3000/api/login', form).then((res) => {
      if (res.status === 200) {
        console.log('Login exitoso:', res.data);
        // Aquí puedes manejar el token y la redirección según el rol
        window.location.href = '/';
      } else {
        console.log('Error en el login');
      }
    }).catch((error) => {
      console.log('Error en la solicitud:', error);
    });
    // Lógica de inicio de sesión aquí
  };

  const signIn = () => {
    // Lógica de creación de cuenta aquí
  }

  return (
    <div className="flex" style={{ backgroundColor: theme.background, color: theme.primary }}>
      <div className="divide-y-2 mt-20 p-6 w-full" style={{ borderColor: theme.secondary }}>
      <div className="flex gap-10 justify-center">
                <button className="text-sm text-center py-2 font-bold p-3 rounded-t" onClick={() => setIsSignIn(true)} style={{ backgroundColor: isSignIn ? theme.secondary : theme.surface, color: isSignIn ? theme.surface : theme.secondary }}>
                  Iniciar Sesión
                </button>
                <button className="text-sm text-center py-2 font-bold p-3 rounded-t" onClick={() => setIsSignIn(false)} style={{ backgroundColor: isSignIn ? theme.surface : theme.secondary, color: isSignIn ? theme.secondary : theme.surface }}>
                  Crear cuenta
                </button>
      </div>
      {isSignIn ? (<form className="flex flex-col gap-3 mt-5 items-center ">
          <input
            type="text"
            placeholder="Email"
            className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent"
            style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Contraseña"
            className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent"
            style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <Link href="/recoverPassword" className="text-sm" style={{ color: theme.secondary }}>
            Recuperar Contraseña
          </Link>
          <button
            type="button"
            className="py-2 px-20 rounded"
            style={{ backgroundColor: theme.secondary, color: theme.surface }}
            onClick={() => signUp()}
          >
            Ingresar
          </button>
          {/* <p className="text-black text-sm">No tienes una cuenta?</p>
          <Link href="/user" className="text-pink-400 text-sm">
            Crear Usuario
          </Link> */}
        </form>) : (
        <form className="flex flex-col gap-3 mt-5 items-center ">
          <input
            type="text"
            placeholder="Email"
            className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent"
            style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Contraseña"
            className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent"
            style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <input
            type="password"
            placeholder="Confirmar Contraseña"
            className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent"
            style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }}
          />
          <input type="text" placeholder="Nombre" className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent" style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }} />
          <input type="text" placeholder="Apellido" className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent" style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }} />
          <input type="text" placeholder="Teléfono" className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent" style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }} />
          <input type="text" placeholder="Dirección" className="flex text-sm px-4 border-1 rounded py-2 w-80 focus:outline-none focus:ring-2 focus:border-transparent" style={{ borderColor: theme.secondary, color: theme.primary, backgroundColor: theme.surface }} />
          <button
            type="button"
            className="py-2 px-20 rounded"
            style={{ backgroundColor: theme.secondary, color: theme.surface }}
            onClick={() => signUp()}
          >
            Crear
          </button>
        </form>
      )}
      </div>
    </div>
  );
}
