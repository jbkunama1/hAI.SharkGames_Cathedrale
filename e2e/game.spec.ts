import { test, expect, type Page } from '@playwright/test';

async function setup(page: Page, seats: { light: string; dark: string }, seed: string) {
  await page.addInitScript(([s]) => {
    if (!sessionStorage.getItem('init')) {
      localStorage.clear();
      localStorage.setItem('domstadt_prefs_v1', JSON.stringify({ lang: 'de', theme: 'light', sound: false, seats: s, rulesSeen: true }));
      sessionStorage.setItem('init', '1');
    }
  }, [seats]);
  await page.goto(`./?seed=${seed}`);
}

test('Startseite mit Regel-Overlay', async ({ page }, info) => {
  await page.goto('./?seed=demo');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({ path: `docs/screenshots/${info.project.name}-regeln.png` });
  await page.getByRole('button', { name: 'Schließen' }).click();
  await expect(page.getByRole('grid', { name: 'Spielbrett' })).toBeVisible();
});

test('Mensch setzt Kathedrale und Gebäude, Bot antwortet', async ({ page }, info) => {
  await setup(page, { light: 'human', dark: 'easy' }, 'e2e-human');
  const grid = page.getByRole('grid', { name: 'Spielbrett' });
  const box = (await grid.boundingBox())!;
  const at = (x: number, y: number) => ({ x: box.x + (x + 0.5) * (box.width / 10), y: box.y + (y + 0.5) * (box.height / 10) });
  const tap = async (x: number, y: number) => {
    const p = at(x, y);
    if (info.project.name === 'mobile') {
      await page.touchscreen.tap(p.x, p.y);
      await page.touchscreen.tap(p.x, p.y);
    } else {
      await page.mouse.click(p.x, p.y);
    }
  };
  await tap(4, 4);
  await expect(page.getByRole('gridcell', { name: /Kathedrale/ }).first()).toBeVisible();
  // Dunkel (Bot) zieht, dann ist Hell dran
  await expect(page.locator('.tray-active')).toBeVisible({ timeout: 15_000 });
  await page.locator('.tray-active .piece-btn').first().click();
  await page.keyboard.press('r');
  await expect(page.locator('.legal-dot').first()).toBeAttached();
  const dot = await page.locator('[data-cell]').evaluateAll(els => {
    const legal = els.find(e => /legal/.test(e.getAttribute('aria-label') ?? ''));
    return legal?.getAttribute('data-cell');
  });
  const [x, y] = dot!.split(',').map(Number);
  await tap(x, y);
  await expect(page.locator('ol li')).toHaveCount(4, { timeout: 15_000 });
  await expect(page.getByRole('button', { name: /Zurück/ })).toBeEnabled();
  await page.screenshot({ path: `docs/screenshots/${info.project.name}-partie.png` });
  await page.getByRole('button', { name: /Zurück/ }).click();
  await expect(page.locator('ol li')).toHaveCount(2);
});

test('Komplette Partie Bot gegen Bot bis zum Ende', async ({ page }, info) => {
  await setup(page, { light: 'easy', dark: 'medium' }, 'e2e-full');
  await expect(page.getByRole('dialog', { name: /Partie beendet/ })).toBeVisible({ timeout: 200_000 });
  await page.screenshot({ path: `docs/screenshots/${info.project.name}-ende.png` });
  await page.getByRole('button', { name: 'Neue Partie' }).last().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
