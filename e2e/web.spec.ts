import { expect, test } from "@playwright/test";

test("types with mouse wheel, buttons, layers, and copies text", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");

  const editor = page.locator("#editor");
  const modeStatus = page.locator("#mode-status");
  const actionCount = page.locator("#action-count");
  const panel = page.locator("[data-wheel-typer-panel]");
  const currentTile = panel.locator('[data-testid="current-tile"]');

  await expect(modeStatus).toHaveText("Inactive");
  await editor.click();
  await expect(modeStatus).toHaveText("Active");
  await expect(currentTile).toHaveText("A");

  // Scroll 7 steps to 'H', then type via middle click (wheel press).
  for (let i = 0; i < 7; i += 1) {
    await page.mouse.wheel(0, 100);
  }
  await expect(currentTile).toHaveText("H");
  await page.mouse.click(100, 100, { button: "middle" });
  await expect(editor).toHaveValue("H");

  // Scroll 1 step to 'i' (index 7 -> 8), type via tile click.
  await page.mouse.wheel(0, 100);
  await expect(currentTile).toHaveText("i");
  await currentTile.click();
  await expect(editor).toHaveValue("Hi");
  await expect(editor).toBeFocused();

  // Right click inserts space without opening context menu.
  await page.mouse.click(100, 100, { button: "right" });
  await expect(editor).toHaveValue("Hi ");

  // Hold right + scroll twice to switch layer: abc -> ABC -> 123.
  await page.mouse.down({ button: "right" });
  await page.mouse.wheel(0, 100);
  await page.mouse.wheel(0, 100);
  await page.mouse.up({ button: "right" });
  await expect(currentTile).toHaveText("0");
  await expect(editor).toHaveValue("Hi ");

  // Type '0', then delete it, then add new line.
  await currentTile.click();
  await expect(editor).toHaveValue("Hi 0");
  await panel.locator('[data-testid="btn-delete"]').click();
  await expect(editor).toHaveValue("Hi ");
  await panel.locator('[data-testid="btn-newline"]').click();
  await expect(editor).toHaveValue("Hi \n");
  expect(Number(await actionCount.textContent())).toBeGreaterThan(0);

  // Copy button copies text and updates status.
  await page.locator("#copy-btn").click();
  await expect(page.locator("#copy-status")).toHaveText("Copied!");
  const clipboardText = await page.evaluate(() =>
    navigator.clipboard.readText(),
  );
  expect(clipboardText).toBe("Hi \n");

  // Pressing Escape exits typing mode.
  await page.keyboard.press("Escape");
  await expect(modeStatus).toHaveText("Inactive");
});
