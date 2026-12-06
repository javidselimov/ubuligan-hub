import { Outlet } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { Toaster } from "@/shared/ui/sonner";
import { SiteFooter } from "@/widgets/site-footer";
import { SiteHeader } from "@/widgets/site-header";

const Devtools = import.meta.env.DEV ? lazy(() => import("./Devtools")) : () => null;

export function RootLayout() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:start-2 focus:top-2"
      >
        Skip to content
      </a>
      <div aria-hidden="true" className="term-scanlines fixed inset-0 z-[1]" />
      <div className="relative min-h-screen overflow-x-hidden term-grid">
        <SiteHeader />
        <main id="main" className="relative z-[2]">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
      <Toaster position="bottom-right" />
      <Suspense>
        <Devtools />
      </Suspense>
    </>
  );
}
