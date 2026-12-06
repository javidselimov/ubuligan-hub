import { expect, test } from "@playwright/test";

import { expectNoA11yViolations } from "../a11y";

// every top-level route: renders, no console errors, axe clean
const ROUTES = [
  "/",
  "/submit",
  "/ubuligan-skills",
  "/ubuligan-skills/yaddash/yaddash",
  "/definitely/not/a/page/here",
];

const SKILL_MD = "---\nname: yaddash\n---\n# Yaddash\n\nStubbed SKILL.md for the smoke test.\n";

test.beforeEach(async ({ context }) => {
  // Third-party hosts are stubbed: smoke tests check our app, not GitHub's availability.
  await context.route(
    (url) => url.hostname !== "localhost" && url.hostname !== "127.0.0.1",
    (route) =>
      route.request().url().endsWith("SKILL.md")
        ? route.fulfill({
            contentType: "text/plain",
            headers: { "Access-Control-Allow-Origin": "*" },
            body: SKILL_MD,
          })
        : route.fulfill({ status: 204 }),
  );
});

for (const path of ROUTES) {
  test(`${path} renders cleanly and is accessible`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto(path);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoA11yViolations(page);
    expect(errors).toEqual([]);
  });
}

test("skill page renders SKILL.md", async ({ page }) => {
  await page.goto("/ubuligan-skills/yaddash/yaddash");
  await expect(page.getByRole("heading", { name: "Yaddash", level: 1 }).last()).toBeVisible();
  await expect(page.getByText("Stubbed SKILL.md for the smoke test.")).toBeVisible();
});
