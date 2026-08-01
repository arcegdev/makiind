'use client'
import { useCartStore } from "@/stores/cartStore";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { themeColors } from '@/utils/theme';

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

export default function CheckoutModal() {
  const theme = themeColors;
  const router = useRouter();
  const { cart, clearCart, closeCart, isCheckoutOpen, closeCheckout } = useCartStore();
  type CartItem = (typeof cart)[number];

  useEffect(() => {
    if (!isCheckoutOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCheckout();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isCheckoutOpen, closeCheckout]);

  if (!isCheckoutOpen) return null;

  const total = cart.reduce((sum: number, item: CartItem) => sum + item.price * item.quantity, 0);
  const formattedTotal = currencyFormatter.format(total);

  const handleConfirm = () => {
    closeCart();
    clearCart();
    closeCheckout();
    router.push("/success");
  };

  return (
    <div
      className="fixed inset-0 z-1500 flex items-center justify-center backdrop-blur bg-black/20"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeCheckout();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        className="w-full max-w-lg rounded-lg p-6 shadow-xl"
        style={{ backgroundColor: theme.surface, color: theme.primary }}
      >
        <h2 id="checkout-modal-title" className="mb-4 text-2xl font-bold" style={{ color: theme.secondary }}>
          Confirmar pedido
        </h2>
        {cart.length === 0 ? (
          <p style={{ color: theme.muted }}>Tu carrito está vacío</p>
        ) : (
          <ul className="mb-4 max-h-60 overflow-y-auto">
            {cart.map((item: CartItem) => (
              <li key={item.id} className="flex justify-between mb-2 rounded text-lg" style={{ color: theme.primary }}>
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span>{currencyFormatter.format(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-lg mb-4 text-end" style={{ color: theme.primary }}>
          Precio final 👉 <span className="font-bold">{formattedTotal}</span>
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={closeCheckout}
            className="px-4 py-2 rounded border"
            style={{ color: theme.secondary, borderColor: theme.secondary, backgroundColor: theme.surface }}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="px-4 py-2 rounded"
            style={{ backgroundColor: theme.secondary, color: theme.surface }}
            onClick={handleConfirm}
          >
            Confirmar pedido
          </button>
        </div>
      </div>
    </div>
  );
}