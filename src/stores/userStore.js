import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useUserStore = create(persist(
    (set) => ({
      role: 'admin',
    //   clearCart: () => set({ cart: [] }),
    })
  ));