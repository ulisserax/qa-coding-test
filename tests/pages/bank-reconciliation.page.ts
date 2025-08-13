import { Page, Locator, expect } from "@playwright/test";

export class BankReconciliationPage {
  readonly page: Page;
  readonly dataGrid: Locator;
  readonly rowCount: Locator;
  readonly loadingIndicator: Locator;
  readonly gridRow: Locator;
  readonly transactionRow: (index: number) => Locator;

  constructor(page: Page) {
    this.page = page;
    this.dataGrid = page.locator('[data-testid="transactions-grid"]');
    this.gridRow = page.locator(".grid-row");
    this.rowCount = page.locator('[data-testid="row-count"]');
    this.loadingIndicator = page.locator('[data-testid="loading"]');
    this.transactionRow = (index: number) =>
      page.locator(`[data-index="${index}"]`);
  }

  navigateTo = async () => {
    // TODO: Navigate to /bank-reconciliation and wait for page to load
    await this.page.goto("http://localhost:3000/bank-reconciliation");
    // wait for the page to load
    await this.loadingIndicator.waitFor({ state: "hidden" });
  };

  getRowCount = async (): Promise<number> => {
    // TODO: Extract the quantity of rows on the table
    //grid-body is where we can find the virtual scroller that we will be able to scroll the page via automation
    const scroller = this.dataGrid.locator("#grid-body");

    //this is to make sure that the scroller and the first row are visible
    await scroller.waitFor({ state: "visible" }); //scroller (#grid-body)
    await this.gridRow.first().waitFor({ state: "visible" }); //first row(where we can see the first transactionID)

    const uniqueTransactionIds = new Set<string>(); //as the IDs are unique values, we could use a Set to store the transaction IDs and count them next
    let totalCollectedBeforeScroll = 0; //created this variable to keep track of the total collected Ids before each scroll

    for (let i = 0; i < 300; i++) {
      //a for loop here to scroll and collect IDs in order to guarantee we will reach the bottom
      const rows = await this.gridRow.all(); //it will get all the present rows rendered for each scroll (nearly 10-12 Ids per scroll)

      for (const row of rows) {
        const id = await row.getAttribute("data-id"); //get the data-id attribute from each row, because all the transaction IDs contain data-id with values (TXN-0001...)
        if (id) uniqueTransactionIds.add(id); //Transaction Ids will be added to the set created above.
      }

      if (uniqueTransactionIds.size === totalCollectedBeforeScroll) break; //If the number of unique rows hasn't increased since the last scroll, then we reach the bottom

      totalCollectedBeforeScroll = uniqueTransactionIds.size; //The total collected ids will be updated for the variable created, just to keep track of the quantity of Ids we collected

      // Scroll down - a practice to scroll to the next set of rows (nearly 10-12 Ids per scroll as I mentioned), so from the first to the last one in this set and following the loop
      await scroller.evaluate((el) => {
        el.scrollTop += el.clientHeight;
      });

      //This is not the best practice, but it helps to stabilize the scrolling
      await this.page.waitForTimeout(100);
    }

    return uniqueTransactionIds.size; // Return the total number of unique transaction IDs found
  };

  getTransactionAtIndex = async (index: number) => {
    // TODO: Get the transaction data from the specified row
    // HINT: Use [data-rowindex="${index}"] to find the row
    const row = this.transactionRow(index);
    await row.waitFor({ state: "visible" });
    return await row.getAttribute("data-id");
  };

  editTransactionAmount = async (
    transactionId: string,
    newAmount: number
  ): Promise<void> => {
    const row = await this.getTransactionRow(transactionId);
    const amountCell = row.locator('[data-field="amount"]');

    await amountCell.dblclick();

    const editInput = amountCell.locator("input");
    await expect(editInput).toBeVisible();

    await editInput.fill(newAmount.toString());
    await editInput.press("Enter");

    await expect(editInput).toBeHidden();
  };

  getTransactionRow = async (transactionId: string): Promise<Locator> => {
    const visibleRow = this.dataGrid.locator(`[data-id="${transactionId}"]`);
    const isVisible = await visibleRow.isVisible().catch(() => false);

    if (isVisible) {
      return visibleRow;
    }

    await this.scrollToTransaction(transactionId);
    await expect(visibleRow).toBeVisible();
    return visibleRow;
  };

  scrollToTransaction = async (transactionId: string): Promise<void> => {
    const gridContainer = this.dataGrid.locator(".MuiDataGrid-virtualScroller");
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const targetRow = this.dataGrid.locator(`[data-id="${transactionId}"]`);
      const isVisible = await targetRow.isVisible().catch(() => false);

      if (isVisible) {
        return;
      }

      await gridContainer.evaluate((element) => {
        element.scrollTop += element.clientHeight / 2;
      });

      await this.page.waitForTimeout(200);
      attempts++;
    }

    throw new Error(`Transaction ${transactionId} not found after scrolling`);
  };
}
