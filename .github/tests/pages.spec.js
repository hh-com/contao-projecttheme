import { expect, test } from '@playwright/test';
import { findProblems } from './axe.js';

const baseURL = process.env.BASE_URL ?? 'http://localhost:8000';
const sitemap = await (await fetch(`${baseURL}/sitemap.xml`)).text();
const paths = [...sitemap.matchAll(/<loc>([^<]+)/g)].map(([, url]) => new URL(url).pathname);

// Pages that are not in the sitemap: error 404, error 401, search results
paths.push('/gibt-es-nicht', '/module/mitglieder/mein-konto', '/suche?keywords=raster');

test('the sitemap contains the demo pages', () => {
    expect(paths.length).toBeGreaterThan(30);
});

for (const path of paths) {
    test(path, async ({ page }) => {
        const problems = [];

        page.on('pageerror', (error) => problems.push(`JavaScript: ${error.message}`));
        page.on('request', (request) => {
            if (!request.url().startsWith(baseURL) && !request.url().startsWith('data:')) {
                problems.push(`External request: ${request.url()}`);
            }
        });
        page.on('response', (response) => {
            if (response.status() >= 400 && response.request().resourceType() !== 'document') {
                problems.push(`Missing file: ${response.url()}`);
            }
        });

        const response = await page.goto(path);

        expect(response.status()).toBeLessThan(500);
        await expect(page.locator('h1')).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scrolling').toBe(true);
        expect([...problems, ...(await findProblems(page))]).toEqual([]);
    });
}
