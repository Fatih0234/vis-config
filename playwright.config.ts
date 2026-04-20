import { defineConfig } from '@playwright/test';
import * as path from 'path';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5000 },
  reporter: 'list',
  projects: [
    {
      name: 'electron',
      testMatch: /.*\.e\.spec\.ts/,
    },
  ],
});
