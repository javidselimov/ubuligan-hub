import { Link } from "@tanstack/react-router";

import { Button } from "@/shared/ui/button";
import { PageShell } from "@/shared/ui/page-shell";

export function NotFoundView() {
  return (
    <PageShell>
      <title>404 — ubuligan-hub</title>
      <p className="mb-2 text-xs text-faint">$ cd {"<path>"}</p>
      <h1 className="text-5xl font-bold uppercase sm:text-7xl">
        <span className="text-primary text-shadow-glow">404</span> not found
      </h1>
      <p className="mt-6 text-sm">
        <span className="text-destructive">zsh:</span> no such file or directory
      </p>
      <Button asChild size="lg" className="mt-10">
        <Link to="/">$ cd ~</Link>
      </Button>
    </PageShell>
  );
}
