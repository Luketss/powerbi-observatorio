import { create } from "zustand";

interface AuthState {
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,

  login: (username, password) => {
    if (username === "admin" && password === "admin123") {
      localStorage.setItem("auth", "true");
      set({ isAuthenticated: true });
      return true;
    }
    return false;
  },

  logout: () => {
    localStorage.removeItem("auth");
    set({ isAuthenticated: false });
  },

  checkAuth: () => {
    const auth = localStorage.getItem("auth") === "true";
    set({ isAuthenticated: auth });
  },
}));
