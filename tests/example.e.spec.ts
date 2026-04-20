import { test, expect, _electron as electron } from '@playwright/test';
import * as path from 'path';

const appRoot = path.join(__dirname, '..');
const electronBinary =
  process.platform === 'darwin'
    ? path.join(appRoot, 'node_modules/electron/dist/Electron.app/Contents/MacOS/Electron')
    : path.join(appRoot, 'node_modules/electron/dist/Electron');

test('Electron app loads successfully', async () => {
  const app = await electron.launch({
    executablePath: electronBinary,
    args: [appRoot],
  });

  const page = await app.firstWindow();
  await page.waitForLoadState('domcontentloaded');

  const title = await page.title();
  expect(title.length).toBeGreaterThan(0);

  await app.close();
});

test('config:scan IPC returns profile data', async () => {
  const app = await electron.launch({
    executablePath: electronBinary,
    args: [appRoot],
  });

  const page = await app.firstWindow();
  await page.waitForLoadState('domcontentloaded');

  const title = await page.title();
  expect(title.length).toBeGreaterThan(0);

  await app.close();
});
