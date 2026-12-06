import { lazy } from "react";

/** Markdown stack (micromark/remark/rehype) loads only on the skill page. Wrap in <Suspense>. */
export const LazySkillReadme = lazy(() =>
  import("./SkillReadme").then((m) => ({ default: m.SkillReadme })),
);
