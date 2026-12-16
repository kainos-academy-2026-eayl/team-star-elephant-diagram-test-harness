import { type Locator, type Page } from '@playwright/test';

export class CataloguePage {
    readonly heading: Locator;
    readonly searchInput: Locator;
    readonly searchButton: Locator;
    readonly productCards: Locator;
    readonly productTitles: Locator;
    readonly noProductsMessage: Locator;
    readonly applyFiltersButton: Locator;
    readonly activeFilters: Locator;
    readonly basketLink: Locator;

    constructor(private readonly page: Page) {
        this.heading = page.getByRole('heading', { level: 1, name: 'Browse Products' });
        this.searchInput = page.getByRole('searchbox', { name: 'Search products' });
        this.searchButton = page.getByRole('button', { name: 'Search' });
        this.productCards = page.locator('article.product-card');
        this.productTitles = page.locator('.product-card__title');
        this.noProductsMessage = page.getByText('No products found.');
        this.applyFiltersButton = page.getByRole('button', { name: 'Apply filters' });
        this.activeFilters = page.getByRole('list', { name: 'Active filters' }).getByRole('link');
        this.basketLink = page.locator('a.navbar-basket');
    }

    async goto(query: Record<string, string> = {}) {
        const search = new URLSearchParams(query).toString();
        await this.page.goto(`/products${search ? `?${search}` : ''}`);
    }

    async search(query: string) {
        await this.searchInput.fill(query);
        await this.searchButton.click();
    }

    card(name: string): Locator {
        return this.productCards.filter({ has: this.page.getByRole('link', { name, exact: true }) });
    }

    // Each category checkbox is labelled with its name followed by its product count, e.g. "Clothing 12".
    categoryFilter(name: string): Locator {
        return this.page
            .getByRole('group', { name: 'Categories' })
            .getByRole('checkbox', { name: new RegExp(`^${escapeRegExp(name)} \\d+$`) });
    }

    async chooseCategory(name: string) {
        await this.categoryFilter(name).check();
        await this.applyFiltersButton.click();
    }

    async openProduct(name: string) {
        await this.page.getByRole('link', { name: `View details for ${name}` }).click();
    }
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
