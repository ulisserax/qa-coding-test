import { test, expect } from "@playwright/test";
import { BankReconciliationPage } from "../pages/bank-reconciliation.page";

test.describe("Bank Reconciliation - Basic Testing", () => {
  test("should display bank transactions correctly", async ({ page }) => {
    const bankPage = new BankReconciliationPage(page);

    // TODO: Implement this test
    // 1. Navigate to the bank reconciliation page
    await bankPage.navigateTo();
    // 2. Verify the page loads correctly
    await expect(bankPage.page).toHaveURL("/bank-reconciliation");
    await expect(bankPage.dataGrid).toBeVisible();

    // 3. Check that transactions are displayed
    await expect(bankPage.dataGrid).toBeVisible();
    const transactionID = await bankPage.getTransactionAtIndex(1);
    console.log(`Second transaction ID: ${transactionID}`);
    const rowAmount = await bankPage.getRowCount();
    // 4. Verify row count shows correct number
    await expect(bankPage.loadingIndicator).not.toBeVisible();
    await expect(rowAmount).toBe(1000);

    console.log(`Total rows: ${rowAmount}`);

    // Example assertions you might use:
    // await expect(bankPage.dataGrid).toBeVisible();
    // await expect(bankPage.rowCount).toContainText('1000');
  });

  test.skip("live debugging session", async ({ page }) => {
    const bankPage = new BankReconciliationPage(page);
  });
});
