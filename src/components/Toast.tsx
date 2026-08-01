'use client'
import { useEffect } from "react";
import { useCartStore } from "../stores/cartStore";
import './index.css'

export default function Toast() {
  const { message, clearMessage } = useCartStore();

  // Hacer que desaparezca solo después de 3 segundos
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => clearMessage(), 3000);
      return () => clearTimeout(timer);
    }
  }, [message, clearMessage]);

  if (!message) return null;

  return (
    <div className="fixed bottom-5 right-5 bg-fuchsia-900/90 text-white px-4 py-2 rounded-lg shadow-lg animate-fade-in">
      {message}
    </div>
  );
}