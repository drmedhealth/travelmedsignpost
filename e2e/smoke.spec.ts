import { expect, test, type Page } from "@playwright/test";

import { MOCK_EXPLANATION, anthropicSse } from "./fixtures/anthropic";

/** Every provider endpoint is intercepted: tests must never reach a real AI service. */
async function mockProviders(page: Page) {
  const calls: string[] = [];
  await page.route(
    /https:\/\/(api\.anthropic\.com|api\.openai\.com|generativelanguage\.googleapis\.com|openrouter\.ai)\/.*/,
    async (route) => {
      calls.push(`${route.request().method()} ${route.request().url()}`);
      if (route.request().method() === "GET") {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: '{"id":"claude-opus-5-5"}',
        });
      }
      return route.fulfill({
        status: 200,
        headers: { "content-type": "text/event-stream" },
        body: anthropicSse(MOCK_EXPLANATION),
      });
    },
  );
  return calls;
}

/** Most tests start as a returning visitor, so the first-visit notice does not cover the page. */
async function acceptNotice(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("travelmedsignpost.noticeAccepted.v1", "1");
  });
}

async function saveFakeKey(page: Page) {
  await page.goto("/settings");
  await page.getByLabel(/Anthropic API key/).fill("sk-ant-e2e-not-a-real-key");
  await page.getByRole("button", { name: "Save key" }).click();
  await expect(page.getByText("saved, encrypted")).toBeVisible();
}

test("home page renders the hero, branding and the first-visit notice", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pre-travel consults");
  await expect(page.getByRole("link", { name: /Support/ }).first()).toBeVisible();
  await expect(page.getByText("Developed by")).toContainText("Dr. Nilesh Panchal");

  const notice = page.getByTestId("first-visit-notice");
  await expect(notice).toContainText("Not affiliated with CDC");
  await page.getByTestId("notice-accept").click();
  await expect(notice).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("first-visit-notice")).toHaveCount(0);
});

test("example case builds a cited plan and copies it as a note", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await acceptNotice(page);
  const calls = await mockProviders(page);
  await page.goto("/plan");
  await page.getByTestId("sample-safari").click();

  const plan = page.getByTestId("plan");
  await expect(plan).toBeVisible();
  await expect(plan).toContainText("Kenya");
  await expect(page.getByTestId("vaccine-yellowFever")).toBeVisible();
  await expect(page.getByTestId("malaria-kenya")).toBeVisible();
  expect(await page.getByTestId("citation").count()).toBeGreaterThan(5);
  await expect(page.getByTestId("verified-stamp")).toContainText("verified on");
  await expect(
    plan.getByRole("link", { name: /Check current CDC Travel Health Notices/ }),
  ).toBeVisible();
  await expect(plan).toContainText("not affiliated with");

  await page.getByTestId("copy-note").click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("PRE-TRAVEL CONSULTATION PLAN");
  expect(copied).toContain("VACCINES");
  expect(copied).toContain("MALARIA");
  expect(copied).toMatch(/References/i);
  expect(copied).toContain("cdc.gov");

  // Building the plan never touches the network.
  expect(calls).toEqual([]);
});

test("the form builds a plan for a destination picked by hand", async ({ page }) => {
  await acceptNotice(page);
  await page.goto("/plan");
  await page.getByTestId("destination-select").selectOption("peru");
  await page.getByTestId("add-destination").click();
  await page.getByTestId("build-plan").click();
  await expect(page.getByTestId("plan")).toContainText("Peru");
  await expect(page.getByTestId("malaria-peru")).toBeVisible();
});

test("settings model picker is a real select with a custom option", async ({ page }) => {
  await acceptNotice(page);
  await page.goto("/settings");
  const select = page.getByLabel("Model", { exact: true });
  await expect(select).toBeVisible();
  expect(await select.evaluate((el) => el.tagName)).toBe("SELECT");
  await select.selectOption({ label: "Custom model…" });
  const custom = page.getByLabel("Custom model ID");
  await expect(custom).toBeVisible();
  await custom.fill("my-local-model");
  await expect(custom).toHaveValue("my-local-model");
});

test("theme toggle switches between light and dark", async ({ page }) => {
  await acceptNotice(page);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Switch to dark theme" }).first().click();
  await expect(html).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Switch to light theme" }).first().click();
  await expect(html).not.toHaveClass(/dark/);
});

test("a mocked AI explanation flags items that are not in the plan", async ({ page }) => {
  await acceptNotice(page);
  const calls = await mockProviders(page);
  await saveFakeKey(page);
  await page.goto("/plan");
  await page.getByTestId("sample-safari").click();
  await page.getByTestId("ai-run").click();
  await expect(page.getByTestId("ai-output")).toContainText("Overview", { timeout: 15_000 });
  await expect(page.getByRole("alert").filter({ hasText: "not in this plan" })).toContainText(
    "dengue",
  );
  const posts = calls.filter((c) => c.startsWith("POST"));
  expect(posts).toHaveLength(1);
  expect(posts[0]).toContain("https://api.anthropic.com/v1/messages");
});

for (const path of ["/", "/plan", "/coverage", "/settings"]) {
  test(`no horizontal scroll at 320px on ${path}`, async ({ page }) => {
    await acceptNotice(page);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    if (path === "/plan") {
      await page.getByTestId("sample-safari").click();
      await expect(page.getByTestId("plan")).toBeVisible();
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("coverage page shows counts, dates and gaps", async ({ page }) => {
  await acceptNotice(page);
  await page.goto("/coverage");
  await expect(page.getByTestId("coverage-counts")).toContainText("242");
  await expect(page.getByRole("heading", { name: "Coverage gaps" })).toBeVisible();
  await expect(page.getByText("Oxford University Press")).toBeVisible();
});

test("unknown routes show the 404 page", async ({ page }) => {
  await acceptNotice(page);
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
});
