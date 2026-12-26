import { expect, test, type Page } from "@playwright/test";
import type { Attempt } from "../app/api";

const first = "0b8f6c1e-0000-4000-8000-000000000001";
const texts = ["ลองอธิบายแนวคิดของลูป", "ลองดูบรรทัด 3", "จดค่าของตัวแปรแต่ละรอบ"];
type Sent = { source_code?: string; hint_level: number; request_id: string; attempt_id: string; message: string; mode: string };

async function open(page: Page, result: Partial<Attempt> = {}, fail: (body: Sent, count: number) => number | undefined = () => undefined) {
  const sent: Sent[] = [];
  let submissions = 0;
  const done: Sent[] = [];
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname.replace("/api/v1", "");
    const post = route.request().method() === "POST";
    const problem = {
      id: 1, course_id: 1, title: "ผลรวม", topic: "พื้นฐาน", difficulty: "easy", statement: "หาผลรวม", constraints: "-",
      starter_code: [{ language: "cpp", code: "int main() {\n  int a;\n  return 0;\n}" }],
      visible_examples: [{ input: "2 3", expected_output: "5" }],
    };
    if (path === "/me") return route.fulfill({ json: { id: 7, email: null, display_name: "ผู้ทดสอบ", username: "tester" } });
    if (path === "/courses") return route.fulfill({ json: [{ id: 1, title: "หลักสูตรทดสอบ", description: "-" }] });
    if (path === "/courses/1/problems") return route.fulfill({ json: [problem] });
    if (path === "/problems/1") return route.fulfill({ json: problem });
    if (path === "/tutor/capabilities") {
      return route.fulfill({ json: { qwen_cpp_pilot: false, practice: false, chat: false, code_help_languages: ["cpp"] } });
    }
    if (path === "/submissions" && post) {
      return route.fulfill({ status: 202, json: {
        id: `0b8f6c1e-0000-4000-8000-00000000000${++submissions}`, problem_id: 1, kind: "submission", language: "cpp", status: "wrong_answer",
        visible_results: [{ example: 1, status: "wrong_answer", stdout: "6" }], hidden_summary: { passed: 0, total: 2 }, ...result,
      } });
    }
    if (path === "/problems/1/chat" && post) {
      const body = route.request().postDataJSON() as Sent;
      sent.push(body);
      const status = fail(body, sent.length);
      if (status) return route.fulfill({ status, json: { detail: "x" } });
      done.push(body);
      return route.fulfill({ json: { reply: texts[body.hint_level - 1], hint_level: body.hint_level, quota_remaining: 9 } });
    }
    if (path === "/problems/1/chat") {
      return route.fulfill({ json: { quota_remaining: done.length ? 9 : 10, messages: done.map((body) => ({
        role: "tutor", content: texts[body.hint_level - 1], created_at: "2026-12-26T00:00:00Z",
        request_id: body.request_id, attempt_id: body.attempt_id, hint_level: body.hint_level, mode: "code",
      })) } });
    }
    return route.fulfill({ status: 404, json: { detail: "x" } });
  });
  await enter(page);
  return sent;
}

async function enter(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /หลักสูตรทดสอบ/ }).click();
  await page.getByRole("button", { name: /ผลรวม/ }).click();
  await page.getByLabel("ภาษา").first().selectOption("cpp");
}

test("reveals three steps in order, charges the first and keeps focus on the new step", async ({ page }) => {
  const sent = await open(page, {}, (_, count) => count === 1 ? 503 : undefined);
  await expect(page.getByText("ส่งตรวจโค้ด C++ นี้ก่อน")).toBeVisible();
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  const ask = page.getByRole("button", { name: /ขอคำใบ้ \(ใช้ 1 ครั้ง/ });
  await expect(ask).toBeDisabled();
  await page.getByRole("checkbox", { name: /ยินยอมให้ส่งโค้ดนี้/ }).check();
  await ask.click();
  await expect(page.getByText("ครั้งนี้ไม่หักจำนวนคำตอบ")).toBeVisible();
  await ask.click();
  await expect(page.getByRole("heading", { name: "1. แนวคิด" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "1. แนวคิด" })).toHaveAccessibleDescription(texts[0]);
  await expect(page.getByText(texts[1])).toHaveCount(0);
  await page.getByRole("button", { name: "ดูขั้นที่ 2: จุดที่ควรดู" }).press("Enter");
  await expect(page.getByRole("heading", { name: "2. จุดที่ควรดู" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "2. จุดที่ควรดู" })).toHaveAccessibleDescription(texts[1]);
  await page.getByRole("button", { name: "ดูขั้นที่ 3: ขั้นตอนถัดไป" }).press("Enter");
  const last = page.getByRole("heading", { name: "3. ขั้นตอนถัดไป" });
  await expect(last).toBeFocused();
  await expect(last).toHaveAccessibleDescription(texts[2]);
  await expect(page.getByText(texts[2])).toBeVisible();
  await expect(page.getByRole("button", { name: /ดูขั้นที่|ขอคำใบ้ \(/ })).toHaveCount(0);
  await expect(page.getByText("AI อาจชี้ผิดบรรทัดได้")).toBeVisible();
  expect(sent.map((body) => body.hint_level)).toEqual([1, 1, 2, 3]);
  expect(sent[0].request_id).toBe(sent[1].request_id);
  expect(new Set(sent.map((body) => body.request_id)).size).toBe(3);
  expect(sent.map((body) => "source_code" in body)).toEqual([true, true, false, false]);
  await expect(page.getByText("คำตอบ AI คงเหลือ 9 ครั้ง")).toBeVisible();
  expect(sent.every((body) => body.mode === "code" && body.message === "ขอคำใบ้" && body.attempt_id === first)).toBe(true);
});

for (const [name, result, text] of [
  ["a passing submission", { status: "accepted", visible_results: [{ example: 1, status: "accepted", stdout: "5" }] }, "โค้ดนี้ผ่านแล้ว"],
  ["a compile error", { status: "compile_error", visible_results: [] }, "โค้ดยังคอมไพล์ไม่ผ่าน"],
  ["a judge failure", { status: "judging_error", visible_results: [] }, "ระบบตรวจไม่สำเร็จ กรุณาส่งตรวจอีกครั้ง"],
  ["only hidden failures", { visible_results: [{ example: 1, status: "accepted", stdout: "5" }] }, "ตัวอย่างที่เปิดเผยผ่านทั้งหมด"],
] as [string, Partial<Attempt>, string][]) {
  test(`explains why there is no AI hint after ${name}`, async ({ page }) => {
    const sent = await open(page, result);
    await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
    await expect(page.getByText(text)).toBeVisible();
    await expect(page.getByRole("button", { name: /ขอคำใบ้ \(/ })).toHaveCount(0);
    expect(sent).toHaveLength(0);
  });
}

test("points to prepared hints when the program is unsupported", async ({ page }) => {
  await open(page, {}, () => 422);
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  await page.getByRole("checkbox", { name: /ยินยอมให้ส่งโค้ดนี้/ }).check();
  await page.getByRole("button", { name: /ขอคำใบ้ \(/ }).click();
  await expect(page.getByText("AI ช่วยโค้ดนี้ไม่ได้")).toBeVisible();
});

test("keeps paid steps after a new submission and after a reload", async ({ page }) => {
  const sent = await open(page);
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  await page.getByRole("checkbox", { name: /ยินยอมให้ส่งโค้ดนี้/ }).check();
  await page.getByRole("button", { name: /ขอคำใบ้ \(/ }).click();
  await expect(page.getByText(texts[0])).toBeVisible();
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  await expect(page.getByText("คำใบ้จากโค้ดที่ส่งครั้งก่อน")).toBeVisible();
  await expect(page.getByText(texts[0])).toBeVisible();
  await expect(page.getByRole("button", { name: /ขอคำใบ้ \(/ })).toBeEnabled();
  await enter(page);
  await page.getByRole("button", { name: "ดูขั้นที่ 2: จุดที่ควรดู" }).click();
  await expect(page.getByText(texts[1])).toBeVisible();
  expect(sent.map((body) => [body.attempt_id, body.hint_level])).toEqual([[first, 1], [first, 2]]);
});

test("keeps an earlier paid set after paying for a new one", async ({ page }) => {
  const sent = await open(page);
  for (const round of [1, 2]) {
    await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
    if (round === 1) await page.getByRole("checkbox", { name: /ยินยอมให้ส่งโค้ดนี้/ }).check();
    await page.getByRole("button", { name: /ขอคำใบ้ \(/ }).click();
    await expect(page.getByRole("heading", { name: "1. แนวคิด" })).toBeFocused();
  }
  await expect(page.getByRole("button", { name: /ขอคำใบ้ \(/ })).toHaveCount(0);
  await enter(page);
  await page.getByText("คำใบ้จากโค้ดก่อนหน้า (1 ชุด)").press("Enter");
  const earlier = page.getByRole("group").filter({ hasText: "คำใบ้จากโค้ดก่อนหน้า" });
  await earlier.getByRole("button", { name: "ดูขั้นที่ 2: จุดที่ควรดู" }).press("Enter");
  await expect(earlier.getByRole("heading", { name: "2. จุดที่ควรดู" })).toHaveAccessibleDescription(texts[1]);
  await expect(page.getByRole("heading", { name: "2. จุดที่ควรดู" })).toBeFocused();
  await expect(page.getByText("คำใบ้จากโค้ดก่อนหน้า (1 ชุด)")).toBeVisible();
  expect(sent.map((body) => [body.attempt_id.at(-1), body.hint_level])).toEqual([["1", 1], ["2", 1], ["1", 2]]);
});

test("does not promise a free failure when the outcome is unknown", async ({ page }) => {
  await open(page, {}, () => 500);
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  await page.getByRole("checkbox", { name: /ยินยอมให้ส่งโค้ดนี้/ }).check();
  await page.getByRole("button", { name: /ขอคำใบ้ \(/ }).click();
  await expect(page.getByText("ยังไม่ทราบผลคำขอ")).toBeVisible();
  await expect(page.getByText("ครั้งนี้ไม่หักจำนวนคำตอบ")).toHaveCount(0);
});
