import { render, screen } from "@testing-library/react";

import { SkillReadme } from "./SkillReadme";

const skill = { owner: "o", repo: "r", branch: "main", path: "skills/a/SKILL.md" };

it("renders markdown without the frontmatter", () => {
  render(<SkillReadme skill={skill} markdown={"---\nname: a\n---\n# Title\n\nHello"} />);
  expect(screen.getByRole("heading", { name: "Title" })).toBeInTheDocument();
  expect(screen.queryByText(/name: a/)).not.toBeInTheDocument();
});

it("does not render raw HTML", () => {
  const { container } = render(
    <SkillReadme skill={skill} markdown={'<script>alert(1)</script><b onclick="x()">bold</b>'} />,
  );
  expect(container.querySelector("script")).toBeNull();
  expect(container.querySelector("[onclick]")).toBeNull();
});

it("resolves relative links into the repo and drops javascript: links", () => {
  render(<SkillReadme skill={skill} markdown={"[doc](./ref.md) [bad](javascript:alert(1))"} />);
  expect(screen.getByRole("link", { name: "doc" })).toHaveAttribute(
    "href",
    "https://github.com/o/r/blob/main/skills/a/ref.md",
  );
  expect(screen.getByText("bad").closest("a")).not.toHaveAttribute("href");
});
