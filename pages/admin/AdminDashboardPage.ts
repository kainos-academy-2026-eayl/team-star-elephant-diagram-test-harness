import { type Locator, type Page } from '@playwright/test';

export type AdminSection = 'Dashboard' | 'Users' | 'Baskets' | 'Inventory';

// Shared admin header: section tabs, the signed-in staff name and a menu dialog holding the log out button.
export class AdminNav {
    readonly tabs: Locator;
    readonly staffName: Locator;
    readonly menuButton: Locator;
    readonly menu: Locator;
    readonly logoutButton: Locator;

    constructor(private readonly page: Page) {
        this.tabs = page.getByRole('navigation', { name: 'Admin sections' }).getByRole('link');
        this.staffName = page.locator('.admin-staff-chip__name');
        this.menuButton = page.getByRole('button', { name: 'Open admin menu' });
        this.menu = page.getByRole('dialog', { name: 'Admin menu' });
        this.logoutButton = this.menu.getByRole('button', { name: 'Log out' });
    }

    link(name: AdminSection): Locator {
        return this.page.getByRole('navigation', { name: 'Admin sections' }).getByRole('link', { name, exact: true });
    }

    async goTo(name: AdminSection) {
        await this.link(name).click();
    }

    async logout() {
        await this.menuButton.click();
        await this.logoutButton.click();
    }
}

export class AdminDashboardPage {
    readonly nav: AdminNav;
    readonly heading: Locator;
    readonly financeHeading: Locator;
    readonly accessDeniedHeading: Locator;
    readonly error: Locator;
    readonly roleBadge: Locator;
    readonly statCards: Locator;

    constructor(private readonly page: Page) {
        this.nav = new AdminNav(page);
        this.heading = page.getByRole('heading', { level: 1, name: 'Admin dashboard' });
        this.financeHeading = page.getByRole('heading', { level: 1, name: 'Finance dashboard' });
        this.accessDeniedHeading = page.getByRole('heading', { level: 1, name: 'Access denied' });
        this.error = page.locator('main .admin-alert--error');
        this.roleBadge = page.locator('.admin-role-badge');
        this.statCards = page.locator('.admin-stat');
    }

    async goto() { return this.page.goto('/admin'); }

    statCard(label: string): Locator {
        return this.statCards.filter({ has: this.page.getByRole('heading', { name: label, exact: true }) });
    }

    section(name: 'Latest orders' | 'New registrations' | 'Recent stock changes' | 'Low in stock'): Locator {
        return this.page.getByRole('heading', { name, exact: true });
    }
}
