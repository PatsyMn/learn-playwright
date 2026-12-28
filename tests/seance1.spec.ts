import { test, expect } from '@playwright/test';

test('ajouter une tâche', async ({ page }) => {
  // 1. Ouvrir
  await page.goto('https://demo.playwright.dev/todomvc/');

  // 2. Agir
  await page.getByPlaceholder('What needs to be done?').fill('Acheter du pain');
  await page.getByPlaceholder('What needs to be done?').press('Enter');

  // 3. Vérifier
  await expect(page.getByTestId('todo-title')).toHaveText('Acheter du pain');
});
