"use client";
import CartIcon from "@/icons/cart";
import { useCartStore } from "@/stores/cartStore";
import { useMenuStore } from "@/stores/menuStore";
import Link from "next/link";
import { useEffect } from "react";

export default function MenuDrawer() {
  const { isMenuOpen, closeMenu } = useMenuStore();

  return (
    <div
      className={`fixed top-0 left-0 h-full w-80 bg-white shadow-lg transform transition-transform duration-300 z-10 ${
        isMenuOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex justify-between items-center p-4 border-pink-400">
        <h2 className="text-xl font-bold text-pink-400">Menu</h2>
        <button
          onClick={closeMenu}
          className="text-pink-400 hover:text-pink-600 text-lg"
        >
          ✕
        </button>
      </div>

      <div className="p-4 flex flex-col h-full justify-start gap-2">
        <Link className="font-semibold text-pink-400" href="/">
          Categorias
        </Link>
        <div className="divide-y-2 divide-pink-400">
          <Link className="font-semibold text-pink-400" href="/producto/add">
            Agregar Producto
          </Link>
        </div>
        <Link className="font-semibold text-pink-400" href="/pedidos">
          Mis Pedidos
        </Link>
        <Link className="font-semibold text-pink-400" href="/users">
          Clientes
        </Link>
        <Link className="font-semibold text-pink-400" href="/perfil">
          Mi perfil
        </Link>
      </div>
    </div>
  );
}
