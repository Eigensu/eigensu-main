"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Footer from "./Footer";
import Navigation from "./Navigation";
import LetsTalkDrawer from "./LetsTalkModal";
import { track } from "../lib/analytics";

type ModalContextValue = {
  openModal: () => void;
  closeModal: () => void;
  isModalOpen: boolean;
};

const ModalContext = createContext<ModalContextValue | undefined>(undefined);

type Theme = "dark" | "light";

type ThemeContextValue = { theme: Theme; setTheme: (t: Theme) => void };

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within PageShell");
  return ctx;
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within PageShell");
  }
  return context;
}

export default function PageShell({ children }: { children: React.ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // The site runs on one locked palette, so the theme has no visual effect.
  // It starts as "dark" on both server and client so the server-rendered HTML
  // hydrates without a mismatch.
  const [theme, setTheme] = useState<Theme>("dark");

  // Reflect theme changes onto <html data-theme> (drives all CSS vars) and persist.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* storage unavailable (private mode / SSR) — toggle still works in-session */
    }
  }, [theme]);

  const openModal = useCallback(() => {
    setIsModalOpen(true);
    // Every "Book a call" / "Book a demo" button opens this drawer; page_path says where.
    track("demo_click", { cta_location: "drawer" });
  }, []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  // The private /admin pages render on their own, without the site's nav,
  // footer and contact drawer.
  const isAdmin = usePathname()?.startsWith("/admin") ?? false;

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <ModalContext.Provider value={{ openModal, closeModal, isModalOpen }}>
        {isAdmin ? (
          <main className="font-body min-h-screen">{children}</main>
        ) : (
          <div className="font-body min-h-screen flex flex-col">
            <Navigation theme={theme} onContact={openModal} setTheme={setTheme} />
            <main className="flex-1">{children}</main>
            <Footer />
            <LetsTalkDrawer open={isModalOpen} onClose={closeModal} theme={theme} />
          </div>
        )}
      </ModalContext.Provider>
    </ThemeContext.Provider>
  );
}
