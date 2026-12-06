import { Link } from "@tanstack/react-router";

import { env } from "@/shared/config/env";
import { GithubIcon } from "@/shared/ui/github-icon";

const NAV = [
  { to: "/", label: "skills" },
  { to: "/submit", label: "submit" },
] as const;

const navLinkClass =
  "text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-primary data-[status=active]:text-primary sm:text-sm";

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 outline-none focus-visible:text-primary">
          <span aria-hidden="true" className="text-primary">
            ▲
          </span>
          <span className="hidden text-base font-bold tracking-tight text-heading sm:inline">
            ubuligan-hub
          </span>
          <span className="sr-only sm:hidden">ubuligan-hub</span>
          <span aria-hidden="true" className="term-caret hidden sm:inline" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4 sm:gap-8">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true, includeSearch: false }}
              className={navLinkClass}
            >
              <span aria-hidden="true" className="text-faint">
                /
              </span>
              {item.label}
            </Link>
          ))}
          <a
            href="https://reactivite.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className={navLinkClass}
          >
            <span aria-hidden="true" className="text-faint">
              /
            </span>
            reactivite
            <span aria-hidden="true"> ↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            href={`https://github.com/${env.HUB_REPO}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Source on GitHub"
            className="flex size-9 items-center justify-center border border-transparent text-muted-foreground transition-colors hover:border-border-strong hover:text-primary"
          >
            <GithubIcon aria-hidden="true" className="size-5" />
          </a>
        </nav>
      </div>
    </header>
  );
}
