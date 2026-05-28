const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("/");

  await page.fill("#loginEmail", "demo@studytrack.com");
  await page.fill("#loginPassword", "studytrack");
  await page.click('#loginForm button[type="submit"]');

  await expect(page.locator("#appRoot")).toBeVisible();
  await expect(page.locator("#page-dashboard")).toBeVisible();
  await expect(page.locator("#pageTitle")).toHaveText("Dashboard");
});

test("logout works", async ({ page }) => {
  await page.click("#btnLogout");

  await expect(page.locator("#authScreen")).toBeVisible();
  await expect(page.locator("#appRoot")).toHaveClass(/hidden/);
});

test("can navigate to Courses", async ({ page }) => {
  await page.click('.nav-item[data-page="courses"]');

  await expect(page.locator("#page-courses")).toBeVisible();
  await expect(page.locator("#pageTitle")).toHaveText("Courses");
});

test("can navigate to Assignments", async ({ page }) => {
  await page.click('.nav-item[data-page="assignments"]');

  await expect(page.locator("#page-assignments")).toBeVisible();
  await expect(page.locator("#pageTitle")).toHaveText("Assignments");
});

test("can navigate to Study Planner", async ({ page }) => {
  await page.click('.nav-item[data-page="planner"]');

  await expect(page.locator("#page-planner")).toBeVisible();
  await expect(page.locator("#pageTitle")).toHaveText("Study Planner");
});

test("can add a course", async ({ page }) => {
  await page.click('.nav-item[data-page="courses"]');
  await page.click("#btnAddCourse");

  await expect(page.locator("#courseModal")).not.toHaveClass(/hidden/);

  await page.fill("#courseName", "Software Testing");
  await page.fill("#courseInstructor", "Dr. Smith");
  await page.fill("#courseTerm", "Spring 2026");

  await page.click('#courseForm button[type="submit"]');

  await expect(page.locator("#courseModal")).toHaveClass(/hidden/);
  await expect(page.locator("#coursesTableBody")).toContainText("Software Testing");
  await expect(page.locator("#coursesTableBody")).toContainText("Dr. Smith");
  await expect(page.locator("#coursesTableBody")).toContainText("Spring 2026");
});

test("can add an assignment after adding a course", async ({ page }) => {
  await page.click('.nav-item[data-page="courses"]');
  await page.click("#btnAddCourse");

  await page.fill("#courseName", "Software Testing");
  await page.fill("#courseInstructor", "Dr. Smith");
  await page.fill("#courseTerm", "Spring 2026");
  await page.click('#courseForm button[type="submit"]');

  await expect(page.locator("#coursesTableBody")).toContainText("Software Testing");

  await page.click('.nav-item[data-page="assignments"]');
  await page.click("#btnAddAssignment");

  await expect(page.locator("#assignmentModal")).not.toHaveClass(/hidden/);

  await page.fill("#assignTitle", "Test Plan");
  await page.selectOption("#assignCourse", { label: "Software Testing" });
  await page.fill("#assignDueDate", "2026-03-20");
  await page.fill("#assignDueTime", "23:59");
  await page.selectOption("#assignPriority", "3");
  await page.selectOption("#assignStatus", "Not Started");
  await page.fill("#assignEstHours", "4");

  await page.click('#assignmentForm button[type="submit"]');

  await expect(page.locator("#assignmentModal")).toHaveClass(/hidden/);
  await expect(page.locator("#assignmentsTableBody")).toContainText("Test Plan");
  await expect(page.locator("#assignmentsTableBody")).toContainText("Software Testing");
  await expect(page.locator("#assignmentsTableBody")).toContainText("2026-03-20 23:59");
  await expect(page.locator("#assignmentsTableBody")).toContainText("3");
  await expect(page.locator("#assignmentsTableBody")).toContainText("Not Started");
});

test("can add a study session", async ({ page }) => {
  await page.click('.nav-item[data-page="planner"]');
  await page.click("#btnAddSession");

  await expect(page.locator("#sessionModal")).not.toHaveClass(/hidden/);

  await page.fill("#sessionTitle", "Chapter 4 Review");
  await page.fill("#sessionDate", "2026-03-15");
  await page.fill("#sessionStartTime", "18:00");
  await page.fill("#sessionDuration", "90");
  await page.selectOption("#sessionType", "Study");
  await page.fill("#sessionNotes", "Review notes and flashcards");

  await page.click('#sessionForm button[type="submit"]');

  await expect(page.locator("#sessionModal")).toHaveClass(/hidden/);
  await expect(page.locator("#sessionList")).toContainText("Study: Chapter 4 Review");
});

test("assignment button does not open modal when no courses exist", async ({ page }) => {
  page.on("dialog", async (dialog) => {
    expect(dialog.message()).toContain("Add a course first");
    await dialog.accept();
  });

  await page.click('.nav-item[data-page="assignments"]');
  await page.click("#btnAddAssignment");

  await expect(page.locator("#assignmentModal")).toHaveClass(/hidden/);
});