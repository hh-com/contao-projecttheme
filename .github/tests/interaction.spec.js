import { expect, test } from '@playwright/test';
import { findProblems } from './axe.js';

test('skip link', async ({ page }) => {
    await page.goto('/inhaltselemente/texte');
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText('Zum Inhalt springen');

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/inhaltselemente\/texte#main$/);

    await page.keyboard.press('Tab');
    await expect(page.locator('#main :focus')).toBeVisible();
});

test('desktop menu with the keyboard', async ({ page }) => {
    await page.goto('/');

    const button = page.locator('.btn-toggle-submenu').nth(1);
    const link = page.locator('.navigation-main .level_2').getByText('Newsletter').first();

    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(link).toBeVisible();
    expect(await findProblems(page)).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('mobile menu with the keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');

    const button = page.locator('.nav-burger');

    await expect(button).toHaveAccessibleName('Menü');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAccessibleName('Schließen');
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    // Wait until the menu has moved in
    await page.waitForTimeout(500);
    expect(await findProblems(page)).toEqual([]);

    // The focus must not leave the open menu
    await page.locator('.navigation-main a').last().focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#header :focus')).toBeVisible();
});

test('form errors are linked to their field', async ({ page }) => {
    await page.goto('/formularfelder');
    await page.locator('#main form').evaluate((form) => (form.noValidate = true));
    await page.getByRole('button', { name: 'Formular prüfen' }).click();
    await expect(page.locator('p.error').first()).toBeVisible();

    const unlinked = await page.locator('p.error').evaluateAll((errors) => errors
        .filter(({ id }) => !id || !document.querySelector(`[aria-describedby~="${id}"]`))
        .map(({ outerHTML }) => outerHTML));

    expect(unlinked).toEqual([]);
    await expect(page.locator('[name="vorname"]')).toBeFocused();
    expect(await findProblems(page)).toEqual([]);
});

test('lightbox', async ({ page }) => {
    await page.goto('/inhaltselemente/medien');

    const link = page.locator('.content-gallery a[data-lightbox]').nth(1);

    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('dialog.lightbox[open] :focus')).toBeVisible();
    expect(await findProblems(page)).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(link).toBeFocused();
});

test('accordion and slider with the keyboard', async ({ page }) => {
    await page.goto('/inhaltselemente/interaktiv');

    const accordion = page.locator('.handorgel__header__button').first();

    await accordion.focus();
    await page.keyboard.press('Enter');
    await expect(accordion).toHaveAttribute('aria-expanded', 'true');

    await page.locator('.swiper-button-next').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.swiper-slide').nth(1)).toHaveClass(/swiper-slide-active/);
});

test('videos are loaded after a click', async ({ page }) => {
    await page.route(/youtube|vimeo/, (route) => route.fulfill({ contentType: 'text/html', body: '' }));
    await page.goto('/inhaltselemente/medien');
    await expect(page.locator('.content-youtube iframe')).toHaveCount(0);

    await page.locator('.content-youtube button').first().click();
    await expect(page.locator('.content-youtube iframe')).toHaveAttribute('title', /.+/);
});

// Each column must be as wide as its class says
for (const [width, suffixes] of [[700, ['']], [1000, ['-md', '']], [1300, ['-lg', '-md', '']]]) {
    test(`grid columns at ${width} pixels`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });

        for (const path of ['/inhaltselemente/raster', '/formularfelder']) {
            await page.goto(path);

            const columns = await page.locator('.element:visible:not(.fullwidth, .fullwidthpadding)').evaluateAll((elements, suffixes) => elements.flatMap((element) => {
                const name = suffixes.flatMap((suffix) => [...element.classList].filter((name) => new RegExp(`^col(-\\d+)?${suffix}$`).test(name)))[0];
                const columns = name?.match(/\d+/)?.[0];

                if (!columns) {
                    return [];
                }

                const style = getComputedStyle(element.parentElement);
                const row = element.parentElement.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
                const gutter = 32;

                return [{ name: element.className, expected: Math.round(row * columns / 12 - gutter), actual: Math.round(element.getBoundingClientRect().width) }];
            }), suffixes);

            expect(columns.length).toBeGreaterThan(5);
            expect(columns.filter(({ expected, actual }) => Math.abs(expected - actual) > 1)).toEqual([]);
        }
    });
}

// 1280 pixels at 400 % zoom
for (const path of ['/', '/formularfelder', '/inhaltselemente/medien', '/module/termine', '/module/kommentare']) {
    test(`400 % zoom: ${path}`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 256 });
        await page.goto(path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
}
