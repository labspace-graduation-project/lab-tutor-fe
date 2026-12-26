import { expect, test, type Page } from "@playwright/test";
import type { Attempt, Hint, HintSelection, Problem, TutorCapabilities } from "../app/api";

const problem: Problem = {
  id: 3, course_id: 1, title: "ผลรวมช่วง", topic: "อาร์เรย์", difficulty: "easy",
  statement: "ฝึกหาผลรวมในช่วงที่กำหนด", constraints: "โจทย์จำลอง",
  starter_code: [{ language: "c", code: "// C draft" }, { language: "cpp", code: "// C++ draft" }],
  visible_examples: [],
};
const skill = { id: 7, name: "ผลรวมช่วง", lab_problem_id: problem.id };
const student = { id: 7, username: "student", display_name: "นักศึกษาทดสอบ", email: null };
const diagnostic = { skill_id: skill.id, label: "นับไม่ถึงตำแหน่ง r", code: "right_end_excluded", lesson_available: true };

async function mockStudent(page: Page, capabilities: Partial<TutorCapabilities> = {}) {
  let signedIn = true;
  const responses = new Map<string, unknown>([
    ["/me/progress", { total_problems: 1, submissions: 0, solved_problem_ids: [], hint_requests: 0, topics: [] }],
    ["/courses", [{ id: 1, title: "DSA", description: "ทดสอบ" }]],
    ["/courses/1/problems", [problem]],
    ["/problems/3", problem],
    ["/problems/3/hints", []],
    ["/tutor/capabilities", { qwen_cpp_pilot: false, practice: true, chat: false, ...capabilities }],
    ["/courses/1/skills", [skill]],
    ["/skills/7/check", { items: [{ id: 5, kind: "trace", prompt: "ลองคำนวณ" }] }],
    ["/skills/7/lesson", { lessons: [{
      id: 8, position: 1, title: "ขอบเขต", objective: "อ่านช่วง", body: "ตัวอย่าง", exercise: { prompt: "ลองตอบ" },
    }] }],
    ["/skills/7/lesson/complete", { correct: true, explanation: "ทบทวนเสร็จแล้ว" }],
  ]);
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname.slice("/api/v1".length);
    if (path === "/me") {
      return signedIn ? route.fulfill({ json: student }) : route.fulfill({ status: 401, json: {} });
    }
    if (path === "/auth/logout" && route.request().method() === "POST") {
      signedIn = false;
      return route.fulfill({ status: 204 });
    }
    if (!responses.has(path)) throw new Error("Unexpected request: " + path);
    await route.fulfill({ json: responses.get(path) });
  });
}

async function openLab(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /DSA/ }).click();
  await page.getByRole("button", { name: /ผลรวมช่วง/ }).click();
  await expect(page.getByRole("heading", { name: problem.title, exact: true })).toBeVisible();
}

for (const language of ["c", "cpp"]) {
  test("returns keyboard focus to the " + language + " editor after mobile practice", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await mockStudent(page);
    await openLab(page);
    const problemTab = page.getByRole("tab", { name: "โจทย์และคำใบ้" });
    const editorTab = page.getByRole("tab", { name: "โค้ดและผลตรวจ" });
    await problemTab.press("ArrowRight");
    const selector = page.locator("#language");
    await selector.selectOption(language);
    await page.getByRole("button", { name: "โหมดข้อความ" }).click();
    const editor = page.locator("#code-editor");
    await editor.fill("// retained");

    for (const [start, exit] of [["เช็กทักษะ", "ข้ามเช็กทักษะ ไปทำแล็บ"], ["บทเรียนสั้น", "ไปทำแล็บ"]]) {
      await editorTab.press("ArrowLeft");
      await page.getByRole("button", { name: start, exact: true }).press("Enter");
      await page.getByLabel("คำตอบของคุณ").waitFor();
      await page.getByRole("button", { name: exit, exact: true }).press("Enter");
      await expect(selector).toBeFocused();
      await expect(editorTab).toHaveAttribute("aria-selected", "true");
      await expect(selector).toHaveValue(language);
      await expect(editor).toHaveValue("// retained");
    }
  });

  test("preserves the " + language + " editor through skip, retry and lesson completion", async ({ page }) => {
    await mockStudent(page);
    const requests: string[] = [];
    await page.route("**/skills/7/check/answers", (route) => {
      requests.push(route.request().postDataJSON().request_id);
      return requests.length === 1
        ? route.fulfill({ status: 503, json: {} })
        : route.fulfill({ json: { correct: false, explanation: "ลองทบทวน", recommend: "lesson" } });
    });
    await openLab(page);
    await page.locator("#language").selectOption(language);
    await page.getByRole("button", { name: "โหมดข้อความ" }).click();
    const editor = page.locator("#code-editor");
    await editor.fill("// retained");
    const check = page.getByRole("button", { name: "เช็กทักษะ", exact: true });
    await check.click();
    await page.getByRole("button", { name: /ข้ามเช็ก/ }).click();
    await expect(page.locator("#language")).toBeFocused();
    await check.click();
    const answer = page.getByLabel("คำตอบของคุณ");
    await expect(page.getByText(/ระบบนับคำตอบแรกของแต่ละข้อ/)).toBeVisible();
    await answer.fill("2");
    await page.getByRole("button", { name: "ส่งคำตอบ" }).click();
    await page.getByRole("button", { name: /ลองส่งคำตอบ/ }).click();
    await page.getByRole("button", { name: "อ่านบทเรียนสั้น" }).click();
    expect(requests[0]).toBeTruthy();
    expect(requests).toEqual([requests[0], requests[0]]);
    await answer.fill("3");
    await page.getByRole("button", { name: "ส่งคำตอบ" }).click();
    await expect(page.getByText("ทบทวนเสร็จแล้ว")).toBeVisible();
    await page.getByRole("button", { name: "ไปทำแล็บ" }).click();
    await expect(page.locator("#language")).toBeFocused();
    await expect(editor).toHaveValue("// retained");
    await expect(page.locator("#language")).toHaveValue(language);
  });
}

test("refreshes progress, history and the Thai recommendation after judging", async ({ page }) => {
  await mockStudent(page);
  let accepted = false;
  const attempt = {
    id: "judged", problem_id: 3, kind: "submission", language: "c", status: "accepted",
    visible_results: [], hidden_summary: { passed: 2, total: 2 },
  };
  await page.route("**/me/progress", (route) => route.fulfill({ json: {
    total_problems: 2, submissions: accepted ? 1 : 0, solved_problem_ids: accepted ? [3] : [],
    hint_requests: 0, topics: [],
  } }));
  await page.route("**/me/submissions**", (route) => route.fulfill({
    json: accepted ? [{ ...attempt, created_at: "2026-12-26T00:00:00Z" }] : [],
  }));
  await page.route("**/me/recommendations", (route) => route.fulfill({ json: [{
    course_id: 1, topic: problem.topic, difficulty: problem.difficulty,
    problem_id: accepted ? 4 : 3, title: accepted ? "ผลรวมสะสม" : problem.title,
    reason: accepted ? "ฝึกต่อจากผลรวมช่วง" : "เริ่มฝึกอาร์เรย์",
  }] }));
  await page.route("**/submissions", (route) => route.fulfill({
    status: 202, json: { ...attempt, status: "queued", hidden_summary: null },
  }));
  await page.route("**/submissions/judged", (route) => {
    accepted = true;
    return route.fulfill({ json: attempt });
  });
  await page.goto("/");
  const progress = page.getByRole("button", { name: "ความก้าวหน้า", exact: true });
  await progress.click();
  await expect(page.locator(".kpi-value").first()).toHaveText("0 / 2");
  await page.getByRole("button", { name: /เริ่มฝึกอาร์เรย์/ }).click();
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  await expect(page.getByText("ผ่าน 2 / 2")).toBeVisible({ timeout: 10000 });
  await progress.click();
  await expect(page.locator(".kpi-value").first()).toHaveText("1 / 2");
  await expect(page.locator(".history-row")).toContainText("ส่งตรวจทั้งหมด · โจทย์ #3");
  await expect(page.getByRole("button", { name: /ผลรวมสะสม.*ฝึกต่อจากผลรวมช่วง/ })).toBeVisible();
  await expect(page.getByText("เริ่มฝึกอาร์เรย์")).toHaveCount(0);
});

for (const practice of [true, false]) {
  test("keeps ordinary judging usable with practice " + (practice ? "on" : "off"), async ({ page }) => {
    await mockStudent(page, { practice });
    await page.route("**/submissions", (route) => route.fulfill({ json: {
      id: "ordinary", problem_id: 3, language: "c", kind: "submission", status: "wrong_answer",
      visible_results: [], hidden_summary: { passed: 1, total: 2 },
      ...(practice ? {} : { diagnostics: [diagnostic] }),
    } }));
    await openLab(page);
    await expect(page.getByRole("button", { name: "เช็กทักษะ", exact: true })).toHaveCount(practice ? 1 : 0);
    await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
    await expect(page.getByText("ผ่าน 1 / 2")).toBeVisible();
    await expect(page.getByText("จุดที่ควรทบทวน")).toHaveCount(0);
  });
}

for (const width of [320, 640]) {
  test("keeps Run and Submit distinct with keyboard navigation at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await mockStudent(page);
    const result: Attempt = {
      id: "attempt", problem_id: 3, language: "c", kind: "submission",
      status: "wrong_answer", visible_results: [], hidden_summary: { passed: 1, total: 2 },
      diagnostics: [diagnostic, { ...diagnostic, code: "other", label: "ตรวจสอบช่วง", lesson_available: false }],
    };
    await page.route("**/runs", (route) => route.fulfill({ json: { ...result, kind: "run", hidden_summary: null } }));
    await page.route("**/submissions", (route) => route.fulfill({ json: { ...result, status: "queued" } }));
    await page.route("**/submissions/attempt", (route) => route.fulfill({ json: result }));
    await openLab(page);
    const problemTab = page.getByRole("tab", { name: "โจทย์และคำใบ้" });
    const editorTab = page.getByRole("tab", { name: "โค้ดและผลตรวจ" });
    if (width === 640) {
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    }
    await problemTab.press("ArrowRight");
    await expect(editorTab).toBeFocused();
    await expect(editorTab).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Tab");
    await expect(page.locator("#language")).toBeFocused();
    await page.getByRole("button", { name: "รันตัวอย่าง" }).press("Enter");
    const label = page.getByText(diagnostic.label, { exact: true });
    await expect(page.getByRole("heading", { name: "ผลรันตัวอย่าง" })).toBeVisible();
    await expect(label).toHaveCount(0);
    await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).press("Enter");
    await expect(label).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(diagnostic.code)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /ทบทวนบทเรียนเรื่อง/ })).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: /ทบทวนบทเรียนเรื่อง/ }).press("Enter");
    await expect(problemTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("heading", { name: /ขอบเขต/ })).toBeFocused();
  });
}

for (const width of [390, 1280]) {
  test("restores the student after refresh and clears the session on logout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await mockStudent(page);
    await page.goto("/");
    const profile = page.getByRole("button", { name: "โปรไฟล์", exact: true });
    await expect(profile).toBeVisible();
    await page.reload();
    await profile.click();
    await expect(page.getByText(student.username, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "ออกจากระบบ" }).click();
    await expect(page.getByRole("heading", { name: /เรียนเขียนโค้ด/ })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: /เรียนเขียนโค้ด/ })).toBeVisible();
    await expect(profile).toHaveCount(0);
  });
}

test("only offers code help for advertised C++ and keeps paid steps free after the last reply", async ({ page }) => {
  await mockStudent(page, { code_help_languages: ["cpp"] });
  await page.route("**/problems/3/chat", (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({ json: { messages: [], quota_remaining: 1 } });
    }
    const { hint_level } = route.request().postDataJSON();
    return route.fulfill({ json: { reply: "ลองตรวจขอบเขต " + hint_level, hint_level, quota_remaining: 0 } });
  });
  let submissions = 0;
  await page.route("**/submissions", (route) => route.fulfill({ json: {
    id: "failed" + ++submissions, problem_id: problem.id, language: "cpp", kind: "submission", status: "wrong_answer",
    visible_results: [{ example: 1, status: "wrong_answer", stdout: "0" }], hidden_summary: { passed: 0, total: 2 },
  } }));
  await openLab(page);
  const help = page.getByRole("heading", { name: "คำใบ้ AI จากโค้ด C++" });
  await expect(page.getByRole("button", { name: "เช็กทักษะ", exact: true })).toBeVisible();
  await expect(help).toHaveCount(0);
  await page.locator("#language").selectOption("cpp");
  await expect(help).toBeVisible();
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  const ask = page.getByRole("button", { name: /ขอคำใบ้ \(/ });
  await expect(ask).toBeDisabled();
  await page.getByRole("checkbox", { name: /Modal/ }).check();
  await ask.click();
  await expect(page.getByText("คำตอบ AI คงเหลือ 0 ครั้ง", { exact: true })).toBeVisible();
  for (const level of [2, 3]) {
    await page.getByRole("button", { name: "ดูขั้นที่ " + level }).click();
    await expect(page.getByText("ลองตรวจขอบเขต " + level)).toBeVisible();
  }
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  await expect(page.getByText("ใช้คำตอบ AI สำหรับโจทย์นี้ครบแล้ว")).toBeVisible();
  await expect(ask).toHaveCount(0);
});

test("says why practice is locked during a study round", async ({ page }) => {
  const locked = { status: 423, json: { detail: "Regular practice unavailable during a study session" } };
  await mockStudent(page, { code_help_languages: ["cpp"] });
  let open = true;
  await page.route("**/problems/3/chat", (route) => open && route.request().method() === "GET"
    ? route.fulfill({ json: { messages: [], quota_remaining: 5 } }) : route.fulfill(locked));
  await page.route("**/submissions", (route) => open ? route.fulfill({ json: {
    id: "failed", problem_id: problem.id, language: "cpp", kind: "submission", status: "wrong_answer",
    visible_results: [{ example: 1, status: "wrong_answer", stdout: "0" }], hidden_summary: { passed: 0, total: 2 },
  } }) : route.fulfill(locked));
  const message = page.getByText(/กำลังอยู่ในรอบการศึกษาวิจัย/);
  await openLab(page);
  await page.locator("#language").selectOption("cpp");
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  await page.getByRole("checkbox", { name: /Modal/ }).check();
  open = false; // the round starts in another tab
  await page.getByRole("button", { name: /ขอคำใบ้ \(/ }).click();
  await expect(message).toBeVisible();
  await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
  await expect(page.getByText("ส่งคำขอไม่สำเร็จ")).toBeVisible();
  await expect(message).toBeVisible();
});

for (const language of ["c", "cpp"] as const) {
  test("reveals only requested prepared hints in " + language + " and restores history", async ({ page }) => {
    await mockStudent(page, { code_help_languages: ["cpp"] });
    const saved: Hint[] = [];
    const requests: HintSelection[] = [];
    await page.route("**/problems/3/chat", (route) => {
      expect(route.request().method()).toBe("GET");
      return route.fulfill({ json: { messages: [], quota_remaining: 0 } });
    });
    await page.route("**/problems/3/hints", (route) => {
      if (route.request().method() === "GET") return route.fulfill({ json: saved });
      const body: HintSelection = route.request().postDataJSON();
      requests.push(body);
      if (requests.length === 1) return route.fulfill({ status: 503, json: {} });
      const hint: Hint = {
        problem_id: problem.id, level: body.level, source: "authored", hint: "คำใบ้ทดสอบ " + body.level,
      };
      saved.push(hint);
      return route.fulfill({ json: hint });
    });
    await page.route("**/submissions", (route) => route.fulfill({ json: {
      id: "failed", problem_id: problem.id, language, kind: "submission", status: "wrong_answer",
      visible_results: [], hidden_summary: { passed: 0, total: 2 },
    } }));

    await openLab(page);
    await page.locator("#language").selectOption(language);
    if (language === "cpp") {
      await expect(page.getByText("ใช้คำตอบ AI สำหรับโจทย์นี้ครบแล้ว")).toBeVisible();
    }
    await page.getByRole("button", { name: "ส่งตรวจทั้งหมด" }).click();
    await expect(page.getByText("ผ่าน 0 / 2")).toBeVisible();
    const hints = page.getByRole("complementary", { name: "คำใบ้ทีละขั้น" });
    const first = hints.getByRole("button", { name: "ขอคำใบ้", exact: true });
    await expect(first).toBeEnabled();
    expect(requests).toHaveLength(0);
    await first.click();
    await expect(hints.getByText("เกิดข้อผิดพลาด")).toBeVisible();
    await expect(hints.getByText(/คำใบ้ทดสอบ/)).toHaveCount(0);
    await first.click();
    await expect(hints.getByText("คำใบ้ทดสอบ 1")).toBeVisible();
    expect(requests[1]).toEqual(requests[0]);
    await expect(hints.getByText(/คำใบ้ทดสอบ/)).toHaveCount(1);

    await page.reload();
    await openLab(page);
    await page.locator("#language").selectOption(language);
    await expect(hints.getByText("คำใบ้ทดสอบ 1")).toBeVisible();
    for (const level of [2, 3]) {
      await hints.getByRole("button", { name: "ขอคำใบ้ระดับ " + level }).click();
      await expect(hints.getByText(/คำใบ้ทดสอบ/)).toHaveCount(level);
    }
    await expect(hints.getByText("เปิดคำใบ้ครบทั้ง 3 ระดับแล้ว")).toBeVisible();
    await expect(hints.getByRole("button")).toHaveCount(0);
    expect(requests.map((body) => body.level)).toEqual([1, 1, 2, 3]);
    for (const body of requests) {
      expect(body).toEqual({ language, level: body.level, request_id: expect.any(String) });
    }
    expect(new Set(requests.map((body) => body.request_id)).size).toBe(3);
  });
}

test("isolates saved drafts and only clears the confirmed language", async ({ page }) => {
  await mockStudent(page);
  let account = student.id;
  await page.route("**/api/v1/me", (route) => route.fulfill({ json: { ...student, id: account } }));

  async function enterEditor() {
    await openLab(page);
    await page.getByRole("button", { name: "โหมดข้อความ" }).click();
  }

  const editor = page.locator("#code-editor");
  const language = page.locator("#language");
  const clear = page.getByRole("button", { name: "ลบแบบร่าง" });
  await enterEditor();
  await editor.fill("// saved C");
  await language.selectOption("cpp");
  await expect(editor).toHaveValue("// C++ draft");
  await editor.fill("// saved C++");
  await page.reload();
  await enterEditor();
  await expect(editor).toHaveValue("// saved C");
  await language.selectOption("cpp");
  await expect(editor).toHaveValue("// saved C++");

  account = student.id + 1;
  await enterEditor();
  await expect(editor).toHaveValue("// C draft");
  await language.selectOption("cpp");
  await expect(editor).toHaveValue("// C++ draft");
  await editor.fill("// other student");

  account = student.id;
  await enterEditor();
  await language.selectOption("cpp");
  await expect(editor).toHaveValue("// saved C++");
  page.once("dialog", (dialog) => dialog.dismiss());
  await clear.click();
  await expect(editor).toHaveValue("// saved C++");
  page.once("dialog", (dialog) => dialog.accept());
  await clear.click();
  await expect(editor).toHaveValue("// C++ draft");
  await expect(clear).toHaveCount(0);
  await enterEditor();
  await expect(editor).toHaveValue("// saved C");
  await language.selectOption("cpp");
  await expect(editor).toHaveValue("// C++ draft");
  account = student.id + 1;
  await enterEditor();
  await language.selectOption("cpp");
  await expect(editor).toHaveValue("// other student");
});

test("hides C++ help when the capability is absent", async ({ page }) => {
  await mockStudent(page);
  await openLab(page);
  await page.locator("#language").selectOption("cpp");
  await expect(page.getByRole("button", { name: "เช็กทักษะ", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "คำใบ้ AI จากโค้ด C++" })).toHaveCount(0);
});
