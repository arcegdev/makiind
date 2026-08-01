import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCategoriesStore = create(
    (set) => ({
      categories: [],
      subcategories: [],
      addSubcategories: (subcategories) =>
        set((state) => ({
          subcategories: subcategories,
        })),
        removeSubcategories: () =>
          set((state) => ({
            subcategories: [],
          })),
      addCategories: (categories) =>
        set((state) => ({
          categories: categories,
        })),
        removeCategories: () =>
          set((state) => ({
            categories: [],
          })),
    //   isCheckoutOpen: false, // 👈 nuevo modal de checkout
    //   message: null,
    //   addToCart: (product) =>
    //     set((state) => {
    //       const exists = state.cart.find((item) => item.id === product.id);
    //       let newCart;
    //       if (exists) {
    //          newCart = state.cart.map((item) =>
    //           item.id === product.id
    //             ? { ...item, quantity: item.quantity + 1 }
    //             : item
    //         );
    //       }else {
    //         newCart = [...state.cart, { ...product, quantity: 1 }];
    //       }
    //       return { cart: newCart, message: `${product.nombre} agregado al carrito ✅`, isCartOpen: false };
    //     }),

    //   removeFromCart: (id) =>
    //     set((state) => ({
    //       cart: state.cart.filter((item) => item.id !== id),
    //     })),

    //   clearCart: () => set({ cart: [] }),
    //   toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
    //   closeCart: () => set({ isCartOpen: false }),
      // Checkout modal
    //   openCheckout: () => set({ isCheckoutOpen: true }),
    //   closeCheckout: () => set({ isCheckoutOpen: false }),

      // Manejo del popup
    //   clearMessage: () => set({ message: null }),
    }),
    // {
    //   name: "cart-storage", // clave en localStorage
    // }
  );