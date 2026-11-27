import { expect, test } from '@playwright/test';

const ADMIN_USER = process.env.EVAL_ADMIN_USERNAME || 'demo_admin';
const ADMIN_PASS = process.env.EVAL_ADMIN_PASSWORD || '';
const AUDITOR_USER = process.env.EVAL_AUDITOR_USERNAME || 'demo_auditor';
const AUDITOR_PASS = process.env.EVAL_AUDITOR_PASSWORD || '';
const TECH_USER = process.env.EVAL_TECHNICIAN_USERNAME || 'demo_technician';
const TECH_PASS = process.env.EVAL_TECHNICIAN_PASSWORD || '';

async function loginAs(
  page: import('@playwright/test').Page,
  username: string,
  password: string
) {
  await page.goto('/login');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(
    page.getByRole('heading', { name: 'Warehouse Management' })
  ).toBeVisible();
}

test('technician can load and unload a pallet on the 5x5 warehouse map', async ({
  page,
}) => {
  test.skip(!TECH_PASS, 'EVAL_TECHNICIAN_PASSWORD is not set');

  await loginAs(page, TECH_USER, TECH_PASS);

  // Verify A1 transfer point is clearly distinguished
  await expect(page.getByTestId('cell-A1')).toContainText('TRANSFER');

  // Load pallet into free location A2
  const uniquePallet = `PLT-E2E-${Date.now()}`;
  await page.getByRole('button', { name: 'Load Pallet' }).click();
  await page.getByLabel('Pallet Number').fill(uniquePallet);
  await page.getByLabel('Barcode').fill('BC-E2E-001');
  await page.getByLabel('Item / Product Name').fill('E2E Test Widget');
  await page.getByLabel('Quantity').fill('15');
  await page.getByLabel('Destination Location').selectOption('A2');
  await page.getByRole('button', { name: 'Submit Load' }).click();

  // Verify A2 is now occupied with our pallet
  const cellA2 = page.getByTestId('cell-A2');
  await expect(cellA2).toContainText('OCCUPIED');
  await expect(cellA2).toContainText(uniquePallet);

  // Click A2 to view details and unload
  await cellA2.click();
  await expect(page.getByText('Location A2 Details')).toBeVisible();
  await page.getByRole('button', { name: 'Unload from A2' }).click();

  // Verify A2 returns to FREE
  await expect(cellA2).toContainText('FREE');
});

test('auditor has read-only access to map, shuttle status, and 7-day dashboard', async ({
  page,
}) => {
  test.skip(!AUDITOR_PASS, 'EVAL_AUDITOR_PASSWORD is not set');

  await loginAs(page, AUDITOR_USER, AUDITOR_PASS);

  // Auditor should not see Load Pallet or User Management
  await expect(page.getByRole('button', { name: 'Load Pallet' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'User Management' })).toHaveCount(0);

  // Check Shuttle Status
  await page.getByRole('link', { name: 'Shuttle Status' }).click();
  await expect(page.getByText('Shuttle Identifier')).toBeVisible();
  await expect(page.getByText('Battery Level')).toBeVisible();

  // Check Auditor Dashboard
  await page.getByRole('link', { name: 'Auditor Dashboard' }).click();
  await expect(page.getByText('7-Day Occupancy & Free Capacity')).toBeVisible();
  await expect(page.getByText('Currently Stored Pallets')).toBeVisible();
});

test('admin can access user management', async ({ page }) => {
  test.skip(!ADMIN_PASS, 'EVAL_ADMIN_PASSWORD is not set');

  await loginAs(page, ADMIN_USER, ADMIN_PASS);

  await page.getByRole('link', { name: 'User Management' }).click();
  await expect(page.getByText('Create New User')).toBeVisible();
  await expect(page.getByRole('cell', { name: ADMIN_USER })).toBeVisible();
});
