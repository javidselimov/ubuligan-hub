import { Link } from "@tanstack/react-router";

import { env } from "@/shared/config/env";

const YEAR = new Date().getFullYear(); // module scope: render stays pure
const linkClass = "text-muted-foreground transition-colors hover:text-primary";

export function SiteFooter() {
  const repo = `https://github.com/${env.HUB_REPO}`;
  return (
    <footer className="relative border-t border-border bg-black/40">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 text-sm sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <p className="font-bold text-heading">
            <span aria-hidden="true" className="text-primary">
              ▲{" "}
            </span>
            ubuligan-hub
          </p>
          <p className="mt-2 text-xs leading-relaxed text-subtle">
            Open directory of agent skills, read straight from public GitHub repos.
          </p>
        </div>
        <nav aria-label="Directory">
          <p className="mb-3 text-xs tracking-widest text-subtle uppercase">directory/</p>
          <ul className="space-y-2">
            <li>
              <Link to="/" className={linkClass}>
                └─ all skills
              </Link>
            </li>
            <li>
              <Link to="/submit" className={linkClass}>
                └─ submit a skill
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Project">
          <p className="mb-3 text-xs tracking-widest text-subtle uppercase">project/</p>
          <ul className="space-y-2">
            <li>
              <a href={repo} target="_blank" rel="noopener noreferrer" className={linkClass}>
                └─ source
              </a>
            </li>
            <li>
              <a
                href={`${repo}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                └─ issues
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <p className="border-t border-border py-4 text-center text-xs text-faint">
        © {YEAR} ubuligan-hub
      </p>
    </footer>
  );
}
