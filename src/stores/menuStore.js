import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useMenuStore = create(persist(
    (set) => ({
      isMenuOpen: false,
      clearCart: () => set({ cart: [] }),
      toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
      closeMenu: () => set({ isMenuOpen: false }),
    })
  ));