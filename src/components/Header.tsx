"use client";
import BackIcon from "@/icons/back";
import CartIcon from "@/icons/cart";
import StoreIcon from "@/icons/store";
import { useCartStore } from "@/stores/cartStore";
import { useMenuStore } from "@/stores/menuStore";
import { useCategoriesStore } from "@/stores/categoriesStore";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ShoppingBag } from "lucide-react";
import { themeColors } from '@/utils/theme';

export default function Header({ title, view, setView }: any) {
  const theme = themeColors;
  const { cart, toggleCart } = useCartStore();
  const { isMenuOpen, toggleMenu } = useMenuStore();
  const router = useRouter();
  const pathname = usePathname();
  const isProductPage = pathname?.match("^/producto/([a-zA-Z0-9_-]+)$");
  // Calcular cantidad total de productos en el carrito
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const categoriesStore = useCategoriesStore((state) => state);
  const categorieName: string = categoriesStore.categories.find(
    (cat) => cat.id === parseInt(pathname?.split("/")[2]),
  )?.nombre;

  const getTitle = () => {
    if (isProductPage) return "";
    if (title) return title;
    if (categorieName) return categorieName.toLocaleUpperCase();
    if (pathname === "/") return "MAKIIND";
    return "";
  };

  return (
    <header className="px-3 flex justify-between items-center p-2 shadow-md" style={{ backgroundColor: `${theme.background}cc`, color: theme.primary }}>
      {/* {pathname === '/' ? (
      <button onClick={toggleMenu}>
          <StoreIcon className="inline-block size-7 stroke-pink-400"/>
        </button>
      ) : (
          )} */}
      {pathname !== "/" && (
        <button onClick={() => router.back()}>
          <BackIcon className="inline-block size-6" style={{ fill: theme.secondary }} />
        </button>
      )}
      {isProductPage ? (
        <h1 className="text-lg font-bold text-pink-400 p-2"></h1>
      ) : (
        <h1
          className="text-2xl md:text-3xl font-bold tracking-tighter text-transparent bg-clip-text cursor-pointer"
          style={{ backgroundImage: `linear-gradient(90deg, ${theme.secondary}, ${theme.primary})` }}
          onClick={() => console.log("shop")}
        >
          MAKIIND
        </h1>
      )}

      <div className="relative">
        <button onClick={toggleCart} className="relative">
          <ShoppingBag className="w-6 h-6" style={{ color: theme.primary }} />
          {totalItems > 0 && (
            <span className="absolute top-1 -right-1.5 text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: theme.success, color: theme.primary }}>
              {totalItems}
            </span>
          )}
        </button>
        {/* </Link> */}
      </div>
    </header>
  );
}
