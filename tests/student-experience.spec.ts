import { expect, test } from "@playwright/test";
import type { Course, Problem, TutorCapabilities } from "../app/api";

const course: Course = { id: 1, title: "หลักสูตรทดสอบ", description: "ฝึกเขียนโปรแกรม" };
const problem: Problem = {
  id: 1,
  course_id: course.id,
  title: "หาผลบวกของสองจำนวน",
  topic: "พื้นฐาน",
  difficulty: "easy",
  statement: "รับจำนวนเต็มสองจำนวนแล้วแสดงผลบวก",
  constraints: "ตัวเลขอยู่ระหว่าง 0 ถึง 100",
  starter_code: [{ language: "c", code: "int main(void) { return 0; }" }],
  visible_examples: [{ input: "2 3", expected_output: "5" }],
};
const capabilities: TutorCapabilities = { qwen_cpp_pilot: false, practice: false, chat: false };

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    switch (pathname) {
      case "/api/v1/me":
        await route.fulfill({ status: 401, json: { detail: "Sign in required" } });
        break;
      case "/api/v1/courses":
        await route.fulfill({ json: [course] });
        break;
      case "/api/v1/courses/1/problems":
        await route.fulfill({ json: [problem] });
        break;
      case "/api/v1/problems/1":
        await route.fulfill({ json: problem });
        break;
      case "/api/v1/tutor/capabilities":
        await route.fulfill({ json: capabilities });
        break;
      default:
        await route.abort();
    }
  });
});

test("shows the public landing page and reveals preview hints one at a time", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /เรียนเขียนโค้ด/ })).toBeVisible();
  await expect(page.getByText("คำใบ้ระดับ 1:")).toBeHidden();

  await page.getByRole("button", { name: "ลองขอคำใบ้" }).click();
  await expect(page.getByText("คำใบ้ระดับ 1:")).toBeVisible();
  await expect(page.getByText("คำใบ้ระดับ 2:")).toBeHidden();
  await page.getByRole("button", { name: "คำใบ้ 2/3" }).click();
  await expect(page.getByText("คำใบ้ระดับ 2:")).toBeVisible();
});

test("keeps the lab problem and editor reachable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");
  await page.getByRole("button", { name: "ดูรายวิชาและโจทย์", exact: true }).first().click();
  await expect(page.getByRole("button", { name: "โปรไฟล์", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: new RegExp(course.title) }).click();
  await page.getByRole("button", { name: new RegExp(problem.title) }).click();

  const problemTab = page.getByRole("tab", { name: "โจทย์และคำใบ้" });
  const editorTab = page.getByRole("tab", { name: "โค้ดและผลตรวจ" });
  const run = page.getByRole("button", { name: "รันตัวอย่าง" });
  const submit = page.getByRole("button", { name: "ส่งตรวจทั้งหมด" });
  const problemHeading = page.getByRole("heading", { name: problem.title });

  await expect(problemTab).toHaveAttribute("aria-selected", "true");
  await expect(problemHeading).toBeVisible();
  await expect(run).toBeHidden();
  await editorTab.press("Enter");
  await expect(editorTab).toHaveAttribute("aria-selected", "true");
  await expect(run).toBeVisible();
  await expect(submit).toBeVisible();
  await expect(run).toBeDisabled();
  await expect(submit).toBeDisabled();
  await problemTab.press("Enter");
  await expect(problemHeading).toBeVisible();
});

test("keeps password setup on the signed-in profile on mobile", async ({ page }) => {
  await page.route("**/api/v1/me", (route) => route.fulfill({
    json: { id: 7, display_name: "นักศึกษาทดสอบ", email: "student@example.test", username: null, google_linked: true },
  }));
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");

  const profileTab = page.getByRole("button", { name: "โปรไฟล์", exact: true });
  const setup = page.getByRole("button", { name: "ตั้งรหัสผ่าน", exact: true });
  await expect(profileTab).toBeVisible();
  await expect(setup).toBeHidden();
  await expect(page.getByText("เพิ่มชื่อผู้ใช้และรหัสผ่านเพื่อให้เข้าสู่ระบบได้หลายช่องทาง")).toHaveCount(0);

  await profileTab.press("Enter");
  await expect(profileTab).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "โปรไฟล์ของคุณ" })).toBeVisible();
  await expect(page.getByText("student@example.test", { exact: true })).toBeVisible();
  await expect(page.getByText("ยังไม่ได้ตั้ง", { exact: true })).toBeVisible();
  await expect(page.getByText("เชื่อมแล้ว", { exact: true })).toBeVisible();
  await setup.click();
  await expect(page.getByLabel("อีเมลสำหรับกู้คืนบัญชี")).toBeVisible();
  await page.getByRole("button", { name: "รายวิชา", exact: true }).click();
  await expect(page.getByLabel("อีเมลสำหรับกู้คืนบัญชี")).toBeHidden();
});

test("opens the profile from the desktop account button and offers Google linking there", async ({ page }) => {
  await page.route("**/api/v1/me", (route) => route.fulfill({
    json: { id: 8, display_name: null, email: null, username: "lab_student", google_linked: false },
  }));
  await page.goto("/");

  const link = page.getByRole("button", { name: "เชื่อมบัญชี Google", exact: true });
  await expect(link).toBeHidden();
  await page.getByRole("button", { name: "เปิดโปรไฟล์ของ lab_student" }).click();
  await expect(page.getByRole("heading", { name: "โปรไฟล์ของคุณ" })).toBeVisible();
  await expect(page.getByText("ยังไม่ได้ระบุ", { exact: true })).toHaveCount(2);
  await expect(page.getByRole("button", { name: "ตั้งรหัสผ่าน", exact: true })).toHaveCount(0);
  await expect(link).toBeVisible();
});

test("demo tabs support keyboard navigation and announce run results", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");
  await page.getByRole("button", { name: "ลองเว็บตัวอย่าง" }).click();
  await page.getByRole("button", { name: /หาค่าสูงสุดในอาร์เรย์/ }).click();
  const question = page.getByRole("tab", { name: "โจทย์และคำใบ้" });
  const editor = page.getByRole("tab", { name: "โค้ดและผลตรวจ" });
  await question.press("End");
  await expect(editor).toBeFocused();
  await expect(editor).toHaveAttribute("aria-selected", "true");
  await expect(editor).toHaveCSS("outline-style", "solid");
  await expect(page.locator("#editor-pane")).toBeVisible();
  await editor.press("Home");
  await expect(question).toBeFocused();
  await question.press("ArrowRight");
  await page.getByRole("button", { name: "รันตัวอย่าง" }).click();
  await expect(page.locator('.results-stack[aria-live="polite"]')).toContainText("คาดหวัง");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("returns to the filtered problem page after opening a lab", async ({ page }) => {
  await page.route("**/api/v1/courses/1/problems**", (route) => {
    const offset = new URL(route.request().url()).searchParams.get("offset");
    return route.fulfill({ json: offset === "0"
      ? Array.from({ length: 25 }, (_, i) => ({ ...problem, id: i + 10, title: "Lab " + i }))
      : [problem, { ...problem, id: 2, title: "Other", topic: "Other" }] });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "ดูรายวิชาและโจทย์", exact: true }).first().click();
  await page.getByRole("button", { name: new RegExp(course.title) }).click();
  await page.getByRole("button", { name: "ถัดไป" }).click();
  await page.getByRole("button", { name: /Other/ }).waitFor();
  await page.getByLabel("หัวข้อ", { exact: true }).selectOption(problem.topic);
  const lab = page.getByRole("button", { name: new RegExp(problem.title) });
  await lab.click();
  await expect(page.locator("#problem-pane")).toBeVisible();
  await page.getByRole("button", { name: "รายวิชา", exact: true }).click();
  await expect(lab).toBeVisible();
  await expect(page.getByLabel("หัวข้อ", { exact: true })).toHaveValue(problem.topic);
  await expect(page.getByRole("button", { name: /Other/ })).toHaveCount(0);
});

test("retries dashboard panels independently and returns from empty history pages", async ({ page }) => {
  await page.route("**/api/v1/me", (route) => route.fulfill({ json: {
    id: 7, username: "student", display_name: "นักศึกษา", email: null, google_linked: true,
  } }));
  await page.route("**/api/v1/me/progress", (route) => route.fulfill({ json: {
    total_problems: 1, submissions: 25, solved_problem_ids: [], hint_requests: 0, topics: [],
  } }));
  const attempts = Array.from({ length: 25 }, (_, id) => ({
    id: id + 1, problem_id: 1, kind: "run", language: "c", status: "accepted", created_at: "2026-12-01T00:00:00Z",
  }));
  await page.route("**/api/v1/me/recommendations", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/v1/me/submissions**", (route) =>
    route.fulfill({ json: route.request().url().endsWith("offset=0") ? attempts : [] }));
  for (const path of ["recommendations", "submissions**"]) {
    await page.route("**/api/v1/me/" + path, (route) => route.fulfill({ status: 503, json: {} }), { times: 1 });
  }
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("ความก้าวหน้า").click();
  await button("โหลดโจทย์แนะนำอีกครั้ง").click();
  await expect(page.getByText("ยังไม่มีโจทย์แนะนำในตอนนี้")).toBeVisible();
  await button("โหลดประวัติอีกครั้ง").click();
  await button("ถัดไป").click();
  await expect(page.getByText("ไม่มีประวัติเพิ่มเติม")).toBeVisible();
  await button("ก่อนหน้า").click();
  await expect(page.locator(".history-row")).toHaveCount(25);
});
