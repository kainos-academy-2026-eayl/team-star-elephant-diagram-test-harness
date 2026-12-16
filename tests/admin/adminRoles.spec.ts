import type { AdminRole } from '../../fixtures/env';
import { expect, test } from '../../fixtures/testFixtures';
import { type AdminSection, AdminDashboardPage } from '../../pages/admin/AdminDashboardPage';
import { AdminUserDetailsPage, AdminUsersPage } from '../../pages/admin/AdminUsersPages';

// Mirrors ROLE_PERMISSIONS in the backend's src/models/adminRoles.ts. Finance managers get a separate,
// read-only finance dashboard without section tabs.
const ROLE_DASHBOARDS: Record<AdminRole, { heading: 'Admin dashboard' | 'Finance dashboard'; badge: string; sections: AdminSection[] }> = {
    SuperAdmin: { heading: 'Admin dashboard', badge: 'Super Admin', sections: ['Dashboard', 'Users', 'Baskets', 'Inventory'] },
    Admin: { heading: 'Admin dashboard', badge: 'Admin', sections: ['Dashboard', 'Users', 'Baskets', 'Inventory'] },
    InventoryManager: { heading: 'Admin dashboard', badge: 'Inventory Manager', sections: ['Dashboard', 'Inventory'] },
    FinanceManager: { heading: 'Finance dashboard', badge: 'Finance Manager', sections: [] },
    CustomerService: { heading: 'Admin dashboard', badge: 'Customer Service', sections: ['Dashboard', 'Users', 'Baskets', 'Inventory'] },
};

for (const [role, { heading, badge, sections }] of Object.entries(ROLE_DASHBOARDS) as [AdminRole, (typeof ROLE_DASHBOARDS)[AdminRole]][]) {
    test(`${role} dashboard only offers the sections their role allows`, async ({ page, loginAsAdmin }) => {
        await loginAsAdmin(role);
        const dashboard = new AdminDashboardPage(page);

        await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
        await expect(dashboard.roleBadge).toHaveText(badge);
        await expect(dashboard.nav.tabs).toHaveText(sections);
    });
}

test('roles without user access are refused the user list', async ({ page, loginAsAdmin }) => {
    await loginAsAdmin('InventoryManager');
    const response = await new AdminUsersPage(page).goto();

    expect(response?.status()).toBe(403);
    await expect(new AdminDashboardPage(page).accessDeniedHeading).toBeVisible();
    await expect(page.getByRole('alert')).toHaveText('You do not have permission to view this page or perform this action.');
});

test('roles without basket access are refused the basket list', async ({ page, loginAsAdmin }) => {
    await loginAsAdmin('FinanceManager');
    const response = await page.goto('/admin/baskets');

    expect(response?.status()).toBe(403);
    await expect(new AdminDashboardPage(page).accessDeniedHeading).toBeVisible();
});

test('customer service can view users but is not offered suspend or reactivate', async ({ page, loginAsAdmin, customer }) => {
    await loginAsAdmin('CustomerService');
    const usersPage = new AdminUsersPage(page);
    await usersPage.goto(customer.email);
    await expect(usersPage.row(customer.email).getByRole('button', { name: 'Suspend account' })).toHaveCount(0);
    await usersPage.viewDetails(customer.email);

    const details = new AdminUserDetailsPage(page);
    await expect(details.detail('Email')).toHaveText(customer.email);
    await expect(details.suspendButton).toHaveCount(0);
    await expect(details.reactivateButton).toHaveCount(0);
});
