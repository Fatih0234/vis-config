import { test, expect, _electron as electron } from '@playwright/test';
import * as path from 'path';

const appRoot = path.join(__dirname, '..');
const electronBinary =
  process.platform === 'darwin'
    ? path.join(appRoot, 'node_modules/electron/dist/Electron.app/Contents/MacOS/Electron')
    : path.join(appRoot, 'node_modules/electron/dist/Electron');

test('smoke: main window is visible and loads', async () => {
  const app = await electron.launch({
    executablePath: electronBinary,
    args: [appRoot],
  });

  const page = await app.firstWindow();

  // Wait for the window to fully load
  await page.waitForLoadState('domcontentloaded');

  // Verify the window is visible (has a non-empty title)
  const title = await page.title();
  expect(title.length, `Expected a non-empty window title, got: "${title}"`).toBeGreaterThan(0);

  // Verify the body element exists and is attached (window content rendered)
  const body = page.locator('body');
  await expect(body).toBeAttached();

  await app.close();
});

test('smoke: no console errors on load', async () => {
  const app = await electron.launch({
    executablePath: electronBinary,
    args: [appRoot],
  });

  const page = await app.firstWindow();

  const consoleErrors: string[] = [];

  // Capture only error-level console messages (ignore warnings, info, log, debug)
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(`[console.error] ${msg.text()}`);
    }
  });

  // Also capture uncaught page errors (JavaScript exceptions)
  page.on('pageerror', (err) => {
    consoleErrors.push(`[pageerror] ${err.message}`);
  });

  await page.waitForLoadState('domcontentloaded');

  // Give the app a moment to surface any async errors
  await page.waitForTimeout(1500);

  await app.close();

  expect(
    consoleErrors,
    `Expected zero console errors on startup, but got:\n${consoleErrors.join('\n')}`
  ).toHaveLength(0);
});
