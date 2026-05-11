import { test, expect } from "@playwright/test";

test.describe("Art Inquiry AI Responder", () => {
  test("inbox loads with 3 seeded collector emails", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /inbox/i })).toBeVisible();
    const items = page.getByTestId("email-item");
    await expect(items).toHaveCount(3);
    // Verify each seeded inquiry type is present
    await expect(page.getByText(/purchase|interested in acquiring|acquire/i).first()).toBeVisible();
    await expect(page.getByText(/commission/i).first()).toBeVisible();
    await expect(page.getByText(/shipping/i).first()).toBeVisible();
  });

  test("selecting an email produces a streamed Claude draft in under 5s", async ({ page }) => {
    await page.goto("/");
    const items = page.getByTestId("email-item");
    const start = Date.now();
    await items.first().click();

    const draft = page.getByTestId("draft-textarea");
    await expect(draft).toBeVisible();

    // Wait for streaming to produce non-empty content
    await expect.poll(async () => (await draft.inputValue()).length, {
      timeout: 5_000,
      intervals: [100, 200, 300, 500],
    }).toBeGreaterThan(40);

    const elapsedFirstTokens = Date.now() - start;
    expect(elapsedFirstTokens).toBeLessThan(5_000);

    // Wait for streaming to settle
    await expect(page.getByTestId("draft-status")).toHaveText(/ready|drafted/i, { timeout: 10_000 });
  });

  test("draft tone is gallery-appropriate (warm/professional, no salesy clichés)", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("email-item").first().click();
    const draft = page.getByTestId("draft-textarea");
    await expect(page.getByTestId("draft-status")).toHaveText(/ready|drafted/i, { timeout: 15_000 });
    const text = (await draft.inputValue()).toLowerCase();

    // Warm/professional cues
    expect(text.length).toBeGreaterThan(80);
    expect(text).toMatch(/thank you|grateful|appreciate|delighted/);

    // Salesy / spammy clichés that must NOT appear
    const banned = ["act now", "limited time offer", "buy now", "click here", "don't miss out", "huge discount", "guaranteed roi"];
    for (const phrase of banned) {
      expect(text).not.toContain(phrase);
    }
  });

  test("editing the system prompt changes the regenerated draft tone", async ({ page }) => {
    // Capture a draft with the default prompt
    await page.goto("/");
    await page.getByTestId("email-item").first().click();
    const draft = page.getByTestId("draft-textarea");
    await expect(page.getByTestId("draft-status")).toHaveText(/ready|drafted/i, { timeout: 15_000 });
    const firstDraft = await draft.inputValue();
    expect(firstDraft.length).toBeGreaterThan(20);

    // Edit the system prompt with a distinctive marker phrase
    await page.goto("/prompt");
    const promptBox = page.getByTestId("system-prompt");
    await expect(promptBox).toBeVisible();
    await promptBox.fill(
      "You are a fine-art gallery assistant. Always begin every reply with the exact sentence 'Greetings from the studio.' before anything else. Keep replies warm and professional."
    );
    await page.getByTestId("save-prompt").click();
    await expect(page.getByTestId("prompt-saved")).toBeVisible();

    // Regenerate and verify the new draft reflects the new prompt
    await page.goto("/");
    await page.getByTestId("email-item").first().click();
    await page.getByTestId("regenerate").click();
    await expect(page.getByTestId("draft-status")).toHaveText(/ready|drafted/i, { timeout: 15_000 });
    const secondDraft = await page.getByTestId("draft-textarea").inputValue();

    expect(secondDraft).not.toEqual(firstDraft);
    expect(secondDraft.toLowerCase()).toContain("greetings from the studio");
  });

  test("no API key is exposed in client bundle / page HTML", async ({ page }) => {
    const responses: string[] = [];
    page.on("response", async (resp) => {
      const url = resp.url();
      const ct = resp.headers()["content-type"] || "";
      if (
        url.includes("/_next/static/") &&
        (ct.includes("javascript") || url.endsWith(".js"))
      ) {
        try {
          responses.push(await resp.text());
        } catch {
          /* ignore */
        }
      }
    });

    await page.goto("/");
    await page.getByTestId("email-item").first().click();
    await expect(page.getByTestId("draft-status")).toHaveText(/ready|drafted/i, { timeout: 15_000 });

    // Pull the rendered HTML
    const html = await page.content();
    const haystack = (responses.join("\n") + "\n" + html).toLowerCase();

    // Anthropic keys begin with sk-ant-
    expect(haystack).not.toContain("sk-ant-");
    // Generic env var names should not appear in client code
    expect(haystack).not.toContain("anthropic_api_key");
  });

  test("mark as sent updates the email status", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("email-item").first().click();
    await expect(page.getByTestId("draft-status")).toHaveText(/ready|drafted/i, { timeout: 15_000 });
    await page.getByTestId("mark-sent").click();
    await expect(page.getByTestId("sent-confirmation")).toBeVisible();
    await page.goto("/");
    // The first email should now show as sent
    await expect(page.getByTestId("email-item").first().getByText(/sent/i)).toBeVisible();
  });
});
