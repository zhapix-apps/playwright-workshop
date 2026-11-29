import { test, expect, type Page } from '@playwright/test';

const loginUrl = 'https://zhapix-apps.github.io/playwright-workshop/';
const detailsUrl = `https://zhapix-apps.github.io/playwright-workshop/details.html`;

async function fillCompleteProfileForm(page: Page) {
    await page.getByLabel('Full name').fill('Jordan Lee');
    await page.getByLabel('Email address').fill('jordan.lee@example.com');
    await page.getByLabel('Phone number').fill('5551234567');
    await page.getByLabel('Employee ID').fill('EMP-1042');
    await page.getByLabel('Department').selectOption({ label: 'Quality Assurance' });
    await page.getByLabel('Office location').selectOption({ label: 'Chennai' });
    await page.getByLabel('Hybrid').check();
    await page.getByLabel('Playwright').check();
    await page.getByLabel('Manual Testing').check();
    await page.getByLabel('Additional comments').fill('Automation test profile');
}

test.describe('login page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto(loginUrl);
    });

    test('verify login page title', async ({ page }) => {
        await expect(page).toHaveTitle('Employee Portal | Sign In');
    });

    test('verify Username and Password fields are visible', async ({ page }) => {
        await expect(page.getByLabel('Username')).toBeVisible();
        await expect(page.getByLabel('Password')).toBeVisible();
    });

    test('verify the sign in button is enabled', async ({ page }) => {
        await expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled();
    });

    test('verify attempting to sign in with both fields empty displays and verifies the validation message', async ({ page }) => {
        await page.getByRole('button', { name: 'Sign in' }).click();
        const validationMessage = page.getByRole('alert');
        await expect(validationMessage).toBeVisible();
        await expect(validationMessage).toHaveText('Please enter both username and password.');
    });

    test('verify empty sign in does not navigate away from the login page', async ({ page }) => {
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page).toHaveURL(loginUrl);
    });
});

test.describe('details page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto(detailsUrl);
    });

    test('verify details page title and main heading', async ({ page }) => {
        await expect(page).toHaveTitle('Employee Portal | Profile Details');
        await expect(page.getByRole('heading', { name: 'Personal details' })).toBeVisible();
    });

    test('verify all profile form fields are visible', async ({ page }) => {
        const fieldLabels = [
            'Full name',
            'Email address',
            'Phone number',
            'Employee ID',
            'Department',
            'Office location',
            'Hybrid',
            'Playwright',
            'API Testing',
            'Manual Testing',
            'Additional comments',
        ];

        for (const label of fieldLabels) {
            await expect(page.getByLabel(label)).toBeVisible();
        }
    });

    test('demonstrate locator strategies and count employee cards', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'Personal details' })).toBeVisible();
        await expect(page.getByLabel('Account username')).toBeVisible();
        await expect(page.getByPlaceholder('Enter full name')).toBeVisible();

        const employeeCards = page.locator('article');
        expect(await employeeCards.count()).toBe(2);
        expect(await employeeCards.getByRole('button', { name: 'View Profile' }).count()).toBe(2);
    });

    test('enter and verify full name, email address, phone number, and employee ID', async ({ page }) => {
        await page.getByLabel('Full name').fill('Jordan Lee');
        await page.getByLabel('Email address').fill('jordan.lee@example.com');
        await page.getByLabel('Phone number').fill('5551234567');
        await page.getByLabel('Employee ID').fill('EMP-1042');

        await expect(page.getByLabel('Full name')).toHaveValue('Jordan Lee');
        await expect(page.getByLabel('Email address')).toHaveValue('jordan.lee@example.com');
        await expect(page.getByLabel('Phone number')).toHaveValue('5551234567');
        await expect(page.getByLabel('Employee ID')).toHaveValue('EMP-1042');
    });

    test('select and verify department and office location', async ({ page }) => {
        await page.getByLabel('Department').selectOption({ label: 'Quality Assurance' });
        await page.getByLabel('Office location').selectOption({ label: 'Chennai' });

        await expect(page.getByLabel('Department').locator('option:checked')).toHaveText('Quality Assurance');
        await expect(page.getByLabel('Office location').locator('option:checked')).toHaveText('Chennai');
    });

    test('select Hybrid work mode and verify it is checked', async ({ page }) => {
        await page.getByLabel('Hybrid').check();
        await expect(page.getByLabel('Hybrid')).toBeChecked();
    });

    test('select Playwright and Manual Testing and verify both are checked', async ({ page }) => {
        await page.getByLabel('Playwright').check();
        await page.getByLabel('Manual Testing').check();

        await expect(page.getByLabel('Playwright')).toBeChecked();
        await expect(page.getByLabel('Manual Testing')).toBeChecked();
    });

    test('enter and verify Additional comments', async ({ page }) => {
        await page.getByLabel('Additional comments').fill('Automation test profile');
        await expect(page.getByLabel('Additional comments')).toHaveValue('Automation test profile');
    });

    test('complete the profile form and verify successful save', async ({ page }) => {
        await fillCompleteProfileForm(page);
        await page.getByRole('button', { name: 'Save details' }).click();
        await expect(page.getByRole('status').first()).toHaveText('Details saved successfully for Jordan Lee.');
    });

    test('reset the profile form and verify all controls are cleared', async ({ page }) => {
        await fillCompleteProfileForm(page);
        await page.getByRole('button', { name: 'Reset form' }).click();

        for (const label of ['Full name', 'Email address', 'Phone number', 'Employee ID', 'Additional comments']) {
            await expect(page.getByLabel(label)).toHaveValue('');
        }
        await expect(page.getByLabel('Department')).toHaveValue('');
        await expect(page.getByLabel('Office location')).toHaveValue('');

        for (const mode of ['Office', 'Hybrid', 'Remote']) {
            await expect(page.getByRole('radio', { name: mode })).not.toBeChecked();
        }
        for (const skill of ['Playwright', 'API Testing', 'Manual Testing']) {
            await expect(page.getByRole('checkbox', { name: skill })).not.toBeChecked();
        }
        await expect(page.getByRole('status').first()).toHaveText('Form has been reset.');
    });

    test('locate Asha Raman employee card with a parent locator', async ({ page }) => {
        const ashaCard = page.getByRole('heading', { name: 'Asha Raman' }).locator('..');
        await expect(ashaCard).toBeVisible();
    });

    test('verify the department in Asha Raman card', async ({ page }) => {
        const ashaCard = page.getByRole('heading', { name: 'Asha Raman' }).locator('..');
        await expect(ashaCard.getByText('Department: Quality Assurance')).toBeVisible();
    });

    test('click View Profile within Asha Raman card', async ({ page }) => {
        const ashaCard = page.getByRole('heading', { name: 'Asha Raman' }).locator('..');
        await ashaCard.getByRole('button', { name: 'View Profile' }).click();
        await expect(page.getByRole('status').nth(1)).toHaveText('Viewing profile: Asha Raman');
    });

    test('locate Recovery email from Account username parent', async ({ page }) => {
        const accountUsername = page.getByLabel('Account username');
        const recoveryEmail = accountUsername.locator('..').getByLabel('Recovery email');
        await expect(recoveryEmail).toBeVisible();
    });

    test('enter and verify Recovery email using a sibling locator', async ({ page }) => {
        const accountUsername = page.getByLabel('Account username');
        const recoveryEmail = accountUsername.locator('..').getByLabel('Recovery email');
        await recoveryEmail.fill('jordan.recovery@example.com');
        await expect(recoveryEmail).toHaveValue('jordan.recovery@example.com');
    });
});
