import { expect, test } from "@playwright/test";

test.describe("RedClone end-to-end flows", () => {
  test("homepage renders and dark mode toggle persists", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Home Feed" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Communities" }).first()).toBeVisible();

    const html = page.locator("html");
    const initiallyDark = await html.evaluate((el) => el.classList.contains("dark"));

    await page
      .getByRole("button", {
        name: initiallyDark ? "Switch to light mode" : "Switch to dark mode",
      })
      .click();

    const afterToggleDark = await html.evaluate((el) => el.classList.contains("dark"));
    expect(afterToggleDark).toBe(!initiallyDark);

    await page.reload();
    const afterReloadDark = await html.evaluate((el) => el.classList.contains("dark"));
    expect(afterReloadDark).toBe(!initiallyDark);
  });

  test("legacy /login and /register routes redirect to /auth/[action]", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/\/auth\/login$/);

    await page.goto("/register");
    await expect(page).toHaveURL(/\/auth\/register$/);
  });

  test("full authenticated workflow: register, login, community, post, vote, comment, cleanup", async ({
    page,
  }) => {
    const suffix = Date.now();
    const email = `tester_${suffix}@example.com`;
    const password = "password123";
    const communityName = `TestHub_${suffix}`;
    const postTitle = `Hello RedClone ${suffix}`;
    const commentText = `Great discussion ${suffix}`;

    // 1. Register
    await page.goto("/auth/register");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByLabel("Confirm Password").fill(password);
    await page.getByRole("button", { name: "Create Account" }).click();

    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(page.getByText(/Account created successfully/i)).toBeVisible();

    // 2. Login
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();

    // 3. Create Community
    await page.goto("/communities");
    await page.getByRole("button", { name: "Create Community" }).click();
    await page.getByLabel("Community Name").fill(communityName);
    await page.getByLabel("Description").fill("A community created by automated tests.");
    await page.getByRole("button", { name: "Submit" }).click();

    const communityLink = page.getByRole("link", { name: new RegExp(communityName) }).first();
    await expect(communityLink).toBeVisible();
    await communityLink.click();

    // 4. Create Post
    await expect(page.getByRole("heading", { name: communityName })).toBeVisible();
    await page.getByRole("button", { name: "Create Post" }).click();
    await page.getByLabel("Title").fill(postTitle);
    await page.getByLabel("Content").fill("Automated E2E test post body.");
    await page.getByRole("button", { name: "Post", exact: true }).click();

    const postLink = page.getByRole("link", { name: new RegExp(postTitle) }).first();
    await expect(postLink).toBeVisible();
    await postLink.click();

    // 5. Upvote Post & verify score
    await expect(page.getByRole("heading", { name: postTitle })).toBeVisible();
    const postScore = page.getByTestId("vote-score").first();
    await expect(postScore).toHaveText("0");
    await page.getByRole("button", { name: "Upvote" }).first().click();
    await expect(postScore).toHaveText("1");

    // 6. Add Comment & verify count
    await page.getByLabel("Add a Comment").fill(commentText);
    await page.getByRole("button", { name: "Comment", exact: true }).click();
    await expect(page.getByText(commentText)).toBeVisible();

    // 7. Delete Comment
    const commentCard = page.locator("article", { hasText: commentText });
    await commentCard.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText(commentText)).toHaveCount(0);

    // 8. Delete Post
    await page.getByRole("button", { name: "Delete" }).first().click();
    await expect(page.getByRole("heading", { name: communityName })).toBeVisible();

    // 9. Delete Community
    await page.getByRole("button", { name: "Delete Community" }).click();
    await expect(page).toHaveURL(/\/communities$/);

    // 10. Logout
    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page.getByRole("link", { name: "Login" })).toBeVisible();
  });
});
