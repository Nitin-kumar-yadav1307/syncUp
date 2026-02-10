import { create } from "zustand";

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem("syncUp-theme") || "forest",
  setTheme: (theme) => {
    localStorage.setItem("streamify-theme", theme);
    set({ theme });
  },
}));