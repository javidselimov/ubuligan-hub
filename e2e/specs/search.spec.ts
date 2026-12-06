import { expect, test } from "@playwright/test";

test("search filters skills and opens a skill page", async ({ page }) => {
  await page.goto("/");
  const list = page.getByRole("list", { name: "Skills" });
  await expect(list.getByRole("listitem").first()).toBeVisible();

  await page.keyboard.press("/");
  const search = page.getByRole("searchbox");
  await expect(search).toBeFocused();
  await search.fill("yaddash");

  await expect(page).toHaveURL(/q=yaddash/);
  const link = list.getByRole("link", { name: "yaddash", exact: true });
  await expect(link).toBeVisible();
  await link.click();

  await expect(page).toHaveURL(/\/ubuligan-skills\/yaddash\/yaddash$/);
  await expect(page.getByRole("heading", { level: 1, name: "yaddash" })).toBeVisible();
  await expect(
    page.getByText("npx skills add https://github.com/ubuligan-skills/yaddash"),
  ).toBeVisible();
});

test("unknown query shows the empty state", async ({ page }) => {
  await page.goto("/?q=zzzz-no-such-skill-zzzz");
  await expect(page.getByText(/no skills match/)).toBeVisible();
});

test("submit form validates and builds a prefilled issue link", async ({ page, context }) => {
  // don't hit GitHub (it redirects anonymous users to /login) — keep the popup URL as built
  await context.route("https://github.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>stub</title>" }),
  );
  await page.goto("/submit");
  await page.getByLabel(/--repo/).fill("nope");
  await page.getByRole("button", { name: /submit/i }).click();
  await expect(page.getByText(/Use owner\/repo/)).toBeVisible();

  const popup = page.waitForEvent("popup");
  await page.getByLabel(/--repo/).fill("ubuligan-skills/yaddash");
  await page.getByRole("button", { name: /submit/i }).click();
  const tab = await popup;
  expect(tab.url()).toContain("/issues/new");
  expect(tab.url()).toContain("repo=ubuligan-skills%2Fyaddash");
});
