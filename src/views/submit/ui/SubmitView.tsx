import { SubmitSkillForm } from "@/features/submit-skill";
import { env } from "@/shared/config/env";
import { PageShell } from "@/shared/ui/page-shell";

const STEPS = [
  [
    "01",
    "Fill the form",
    "Point to a public GitHub repo that contains one or more SKILL.md files.",
  ],
  ["02", "Open the issue", "A prefilled issue opens on GitHub — submit it with your account."],
  [
    "03",
    "Auto-review",
    "A GitHub Action checks the repo, adds it to the registry and rebuilds the index.",
  ],
] as const;

export function SubmitView() {
  return (
    <PageShell>
      <title>Submit a skill — ubuligan-hub</title>
      <header className="mb-12 border-b border-border pb-6">
        <p className="mb-2 text-xs text-faint">$ ./submit --help</p>
        <h1 className="text-3xl font-bold tracking-tight uppercase sm:text-5xl">Submit a skill</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed">
          No account here, no backend. Submissions go through a GitHub issue, so everything is
          public and reviewable.
        </p>
      </header>
      <div className="grid gap-12 lg:grid-cols-[1fr_20rem]">
        <section
          aria-label="Submission form"
          className="border border-border bg-black/40 p-6 sm:p-8"
        >
          <SubmitSkillForm hubRepo={env.HUB_REPO} />
        </section>
        <section aria-labelledby="how-title">
          <h2
            id="how-title"
            className="mb-4 font-mono text-xs font-normal tracking-widest text-subtle uppercase"
          >
            session.log
          </h2>
          <ol className="space-y-6">
            {STEPS.map(([n, title, text]) => (
              <li key={n} className="border-s border-border-strong ps-4">
                <p className="text-xs tracking-widest text-primary">{n}</p>
                <p className="mt-1 font-bold text-heading">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-xs text-subtle">
            Repos tagged with the <code className="text-primary">agent-skills</code> or{" "}
            <code className="text-primary">claude-skill</code> topic are picked up automatically.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
