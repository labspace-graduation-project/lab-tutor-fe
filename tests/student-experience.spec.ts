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
