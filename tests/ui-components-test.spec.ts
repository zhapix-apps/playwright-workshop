import { expect, test, type Page } from "@playwright/test";

const loginUrl = "https://zhapix-apps.github.io/playwright-workshop/";
const detailsUrl = "https://zhapix-apps.github.io/playwright-workshop/details.html";

test.beforeEach(async ({ page }) => {
  await page.goto(loginUrl);
});

async function signInToDetailsPage(page: Page) {  // us/pass/Signs in and confirms the details page opens.
  await page.getByRole("textbox", { name: "Username" }).fill("Test User");
  await page.getByRole("textbox", { name: "Password" }).fill("ValidPass123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(detailsUrl);
}

async function fillDetailsForm(page: Page) {   //enters sample details for the save and reset tests.
  await page.getByLabel("Full name").fill("Alex Johnson");
  await page
    .getByRole("textbox", { name: "Email address" })
    .fill("alex.johnson@example.com");
  await page.getByRole("textbox", { name: "Phone number" }).fill("5551234567");
  await page.getByRole("textbox", { name: "Employee ID" }).fill("EMP-2048");
  await page
    .getByRole("combobox", { name: "Department" })
    .selectOption({ label: "Quality Assurance" });
  await page
    .getByRole("combobox", { name: "Office location" })
    .selectOption({ label: "Chennai" });
  await page.getByRole("radio", { name: "Hybrid" }).check();
  await page.getByRole("checkbox", { name: "Playwright" }).check();
  await page.getByRole("checkbox", { name: "Manual Testing" }).check();
  await page
    .getByPlaceholder("Enter comments")
    .fill("Available for hybrid work.");
}

function getEmployeeCard(page: Page, employeeName: string) {
  return page
    .getByRole("heading", { name: employeeName, level: 3 })
    .locator("..");
}

function getRecoveryEmailSibling(page: Page) {
  return page
    .getByRole("textbox", { name: "Account username" })
    .locator("..")
    .getByRole("textbox", { name: "Recovery email" });
}

test("verify the login page title", async ({ page }) => {
  await expect(page).toHaveTitle("Employee Portal | Sign In");
});

test("verify Username and Password fields are visible", async ({ page }) => {
  await expect(page.getByRole("textbox", { name: "Username" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Password" })).toBeVisible();
});

test("verify the Sign in button is enabled", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
});

test("verify validation when signing in with empty fields", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Please enter both username and password.",
  );
});

test("verify empty sign-in does not navigate away", async ({ page }) => {
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(loginUrl);
});

test.describe("employee details page", () => {
  test.beforeEach(async ({ page }) => {
    await signInToDetailsPage(page);
  });

  test("verify the details page title and main heading", async ({ page }) => {
    await expect(page).toHaveTitle("Employee Portal | Profile Details");
    await expect(
      page.getByRole("heading", { name: "Employee Profile", level: 1 }),
    ).toBeVisible();
  });

  test("verify all required form fields are visible", async ({ page }) => {
    for (const name of [
      "Full name",
      "Email address",
      "Phone number",
      "Employee ID",
      "Additional comments",
    ]) {
      await expect(page.getByRole("textbox", { name })).toBeVisible();
    }

    await expect(
      page.getByRole("combobox", { name: "Department" }),
    ).toBeVisible();
    await expect(
      page.getByRole("combobox", { name: "Office location" }),
    ).toBeVisible();
    await expect(page.getByRole("radio", { name: "Hybrid" })).toBeVisible();
    await expect(
      page.getByRole("checkbox", { name: "Playwright" }),
    ).toBeVisible();
    await expect(
      page.getByRole("checkbox", { name: "Manual Testing" }),
    ).toBeVisible();
  });

  test("enter and verify employee identity fields", async ({ page }) => {
    const values: [string, string][] = [
      ["Full name", "Alex Johnson"],
      ["Email address", "alex.johnson@example.com"],
      ["Phone number", "5551234567"],
      ["Employee ID", "EMP-2048"],
    ];

    for (const [name, value] of values) {
      const field = page.getByRole("textbox", { name });
      await field.fill(value);
      await expect(field).toHaveValue(value);
    }
  });

  test("select and verify department and office location", async ({ page }) => {
    const department = page.getByRole("combobox", { name: "Department" });
    const location = page.getByRole("combobox", { name: "Office location" });

    await department.selectOption({ label: "Quality Assurance" });
    await location.selectOption({ label: "Chennai" });

    await expect(department.locator("option:checked")).toHaveText(
      "Quality Assurance",
    );
    await expect(location.locator("option:checked")).toHaveText("Chennai");
  });

  test("select and verify Hybrid work mode", async ({ page }) => {
    const hybrid = page.getByRole("radio", { name: "Hybrid" });
    await hybrid.check();
    await expect(hybrid).toBeChecked();
  });

  test("select and verify Playwright and Manual Testing", async ({ page }) => {
    const playwright = page.getByRole("checkbox", { name: "Playwright" });
    const manualTesting = page.getByRole("checkbox", {
      name: "Manual Testing",
    });

    await playwright.check();
    await manualTesting.check();

    await expect(playwright).toBeChecked();
    await expect(manualTesting).toBeChecked();
  });

  test("enter and verify additional comments", async ({ page }) => {
    const comments = page.getByPlaceholder("Enter comments");
    await comments.fill("Available for hybrid work.");
    await expect(comments).toHaveValue("Available for hybrid work.");
  });

  test("save completed details and verify the success message", async ({
    page,
  }) => {
    await fillDetailsForm(page);
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByRole("status").first()).toHaveText(
      "Details saved successfully for Alex Johnson.",
    );
  });

  test("reset the form and verify all controls are cleared", async ({
    page,
  }) => {
    await fillDetailsForm(page);
    await page.getByRole("button", { name: "Reset form" }).click();

    for (const name of [
      "Full name",
      "Email address",
      "Phone number",
      "Employee ID",
      "Additional comments",
    ]) {
      await expect(page.getByRole("textbox", { name })).toHaveValue("");
    }

    await expect(
      page.getByRole("combobox", { name: "Department" }),
    ).toHaveValue("");
    await expect(
      page.getByRole("combobox", { name: "Office location" }),
    ).toHaveValue("");
    await expect(page.getByRole("radio", { name: "Hybrid" })).not.toBeChecked();
    await expect(
      page.getByRole("checkbox", { name: "Playwright" }),
    ).not.toBeChecked();
    await expect(
      page.getByRole("checkbox", { name: "Manual Testing" }),
    ).not.toBeChecked();
    await expect(page.getByRole("status").first()).toHaveText(
      "Form has been reset.",
    );
  });

  test("locate Asha Raman's employee card using its parent locator", async ({
    page,
  }) => {
    const employeeCards = page.locator("article");
    const viewProfileButtons = page.getByRole("button", {
      name: "View Profile",
    });
    const ashaCard = getEmployeeCard(page, "Asha Raman");

    expect(await employeeCards.count()).toBe(2);
    expect(await viewProfileButtons.count()).toBe(2);
    await expect(ashaCard).toHaveCount(1);
    await expect(ashaCard).toBeVisible();
  });

  test("verify Quality Assurance within Asha Raman's card", async ({
    page,
  }) => {
    const ashaCard = getEmployeeCard(page, "Asha Raman");
    await expect(
      ashaCard.getByText("Department: Quality Assurance", { exact: true }),
    ).toBeVisible();
  });

  test("click View Profile within Asha Raman's card", async ({ page }) => {
    const ashaCard = getEmployeeCard(page, "Asha Raman");
    await ashaCard.getByRole("button", { name: "View Profile" }).click();
    await expect(page.getByText("Viewing profile: Asha Raman")).toBeVisible();
  });

  test("locate Recovery email as a sibling of Account username", async ({
    page,
  }) => {
    const recoveryEmail = getRecoveryEmailSibling(page);
    await expect(recoveryEmail).toBeVisible();
    await expect(recoveryEmail).toHaveCount(1);
  });

  test("enter and verify Recovery email using the sibling locator", async ({
    page,
  }) => {
    const recoveryEmail = getRecoveryEmailSibling(page);
    await recoveryEmail.fill("recovery@example.com");
    await expect(recoveryEmail).toHaveValue("recovery@example.com");
  });
});
