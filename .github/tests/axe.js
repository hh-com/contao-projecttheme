import AxeBuilder from '@axe-core/playwright';

/**
 * Returns the accessibility problems of the current page in a readable form.
 */
export async function findProblems(page) {
    const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();

    return violations.flatMap(({ id, help, nodes }) => nodes.map(({ html }) => `${id}: ${help} – ${html}`));
}
