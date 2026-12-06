import type { ReactNode } from "react";

export type PageShellProps = { children: ReactNode };

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="relative px-4 pt-28 pb-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl animate-boot">{children}</div>
    </div>
  );
}
