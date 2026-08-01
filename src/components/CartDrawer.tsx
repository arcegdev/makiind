"use client";
import supabase from "@/config/supabase";
import CartIcon from "@/icons/cart";
import { useCartStore } from "@/stores/cartStore";
import Link from "next/link";
import { themeColors } from '@/utils/theme';

export default function CartDrawer() {
  const theme = themeColors;
  const {
    cart,
    removeFromCart,
    clearCart,
    isCartOpen,
    closeCart,
    openCheckout,
  } = useCartStore();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const screenHeight = typeof window !== "undefined" ? window.innerHeight : 0;

  return (
    <div
      className={`fixed w-full h-full top-0 right-0 w-80 shadow-lg transform transition-transform duration-300 z-10 ${
        isCartOpen ? "translate-x-0" : "translate-x-full"
      } height-${screenHeight} overflow-y-auto`}
      suppressHydrationWarning
      style={{ backgroundColor: theme.surface, color: theme.primary }}
    >
      <div>
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: theme.secondary }}>
          <h2 className="text-xl font-bold" style={{ color: theme.secondary }}>MI CARRITO</h2>
          <button
            onClick={closeCart}
            className="text-lg"
            style={{ color: theme.secondary }}
          >
            ✕
          </button>
        </div>
      </div>
      <div className={`p-4 flex flex-col justify-between h-3/4 gap-4`}>
        {cart.length === 0 ? (
          <p className="text-lg text-center mt-2 mb-4" style={{ color: theme.muted }}>
            Tu carrito está vacío
          </p>
        ) : (
          <ul>
            {cart.map((item) => (
              <li
                key={item.id}
                className="flex justify-between items-center mb-4 pb-2"
              >
                <span style={{ color: theme.secondary }}>
                  <Link href={`/producto/${item.id}`}>{item.name}</Link> x{" "}
                  {item.quantity}
                </span>
                <div className="flex items-center gap-6 font-bold" style={{ color: theme.secondary }}>
                  <span>${item.price * item.quantity}</span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="px-2.5 rounded border-2"
                    style={{ backgroundColor: theme.secondary, color: theme.surface, borderColor: theme.secondary }}
                  >
                    X
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-col justify-end p-4 h-1/7">
        {cart.length > 0 && (
          <div className="flex flex-col justify-end align-items-end gap-2 mt-4">
            <div className="border-t p-4">
              <p className="flex justify-end text-xl font-semibold" style={{ color: theme.secondary }}>
                Total 💸 ${total.toFixed(2)}
              </p>
            </div>
            <button
              onClick={openCheckout}
              className="rounded py-1.5 font-bold w-full"
              style={{ backgroundColor: theme.secondary, color: theme.surface }}
            >
              Finalizar pedido
            </button>
            <button
              onClick={clearCart}
              className="rounded px-5 mt-2 py-1.5 border-2 font-bold"
              style={{ backgroundColor: theme.primary, color: theme.surface, borderColor: theme.muted }}
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
