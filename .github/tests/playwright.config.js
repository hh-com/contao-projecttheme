import { defineConfig } from '@playwright/test';

// Usage: BASE_URL=http://localhost:8000 npm test
export default defineConfig({
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    workers: 4,
    reporter: 'list',
    use: {
        baseURL: process.env.BASE_URL ?? 'http://localhost:8000',
        channel: 'chrome',
        locale: 'de-DE',
    },
    projects: [
        { name: 'mobile', testMatch: 'pages.spec.js', use: { viewport: { width: 375, height: 800 } } },
        { name: 'desktop', testMatch: 'pages.spec.js', use: { viewport: { width: 1280, height: 900 } } },
        { name: 'interaction', testMatch: 'interaction.spec.js', use: { viewport: { width: 1280, height: 900 } } },
    ],
});
