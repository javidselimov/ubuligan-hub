import { stripFrontmatter } from "./frontmatter";

it("removes the frontmatter block", () => {
  expect(stripFrontmatter("---\nname: a\ndescription: b\n---\n\n# Title\n")).toBe("# Title\n");
});

it("handles CRLF and BOM", () => {
  expect(stripFrontmatter("﻿---\r\nname: a\r\n---\r\nBody")).toBe("Body");
});

it("leaves markdown without frontmatter untouched", () => {
  expect(stripFrontmatter("# Title\n---\n")).toBe("# Title\n---\n");
});
