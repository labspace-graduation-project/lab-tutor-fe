import { expect, test, type Page, type Route } from "@playwright/test";
import type { ConsentKind, StudyAttempt, StudyConsents, StudySession } from "../app/api";
import fixtures from "./fixtures/study.json";

const student = { id: 7, username: "student", display_name: "นักศึกษาทดสอบ", email: null };
const task = {
  title: "โจทย์จำลอง", statement: "PRIVATE-STATEMENT", constraints: "ข้อจำกัดจำลอง", language: "cpp",
  starter_code: "// starter", visible_examples: [{ input: "1 2", expected_output: "3" }],
};
const versions = { terms: "1", privacy: "1", research: "1" };
const notices = { terms: "TERMS-TEXT", privacy: "### PRIVACY-HEADING\n\n- PRIVACY-TEXT", research: "RESEARCH-TEXT" };
const kinds = Object.keys(versions) as ConsentKind[];
const granted = kinds.map((type, index) => (
  { id: index + 1, type, version: "1", accepted_at: "2027-02-04T08:00:00Z", withdrawn_at: null }
));

function openSession(extra: Partial<StudySession> = {}): StudySession {
  return {
    state: "open", started_at: new Date().toISOString(), deadline_at: new Date(Date.now() + 30 * 60_000).toISOString(),
    closed_at: null, submissions_left: 5, ...extra,
  };
}

function attempt(extra: Partial<StudyAttempt> = {}): StudyAttempt {
  return {
    id: "a1", kind: "submission", language: "cpp", status: "queued", visible_results: [], hidden_summary: null,
    compile_output: null, misconceptions: [], phase: "initial", submissions_left: 4, ...extra,
  };
}

type Server = {
  consents: StudyConsents; initial: unknown; follow_up: unknown; result?: StudyAttempt;
  requests: { path: string; method: string; body: Record<string, string> | null }[];
  on: Record<string, (route: Route) => Promise<void> | void>;
};

/** A small stand-in for FastAPI. Any request it does not know fails the test, which also catches help requests. */
async function mockStudy(page: Page, state: Partial<Server> = {}): Promise<Server> {
  const server: Server = {
    consents: { versions, notices, pilot_allowed: true, history: granted },
    initial: openSession(), follow_up: fixtures.locked.json, requests: [], on: {}, ...state,
  };
  const unexpected: string[] = [];
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.slice("/api/v1".length);
    server.requests.push({ path, method: request.method(), body: request.postDataJSON() });
    if (server.on[path]) return server.on[path](route);
    if (path === "/me") return route.fulfill({ json: student });
    if (path === "/me/consents") return route.fulfill({ json: server.consents });
    if (path === "/study/initial") return route.fulfill({ json: server.initial });
    if (path === "/study/follow_up") return route.fulfill({ json: server.follow_up });
    if (path.endsWith("/task")) return route.fulfill({ json: task });
    if (path.startsWith("/study/attempts/")) return route.fulfill({ json: server.result });
    unexpected.push(path);
    return route.fulfill({ status: 500, json: {} });
  });
  checks.push(() => expect(unexpected).toEqual([]));
  return server;
}

const checks: (() => void)[] = [];
test.afterEach(() => { for (const check of checks.splice(0)) check(); });

const part = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

async function writeCode(page: Page, value: string) {
  await page.locator("#code-editor").fill(value);
}

test.use({ hasTouch: true }); // touch devices start with the plain text editor

test("asks for each consent and starts only the first round", async ({ page }) => {
  const server = await mockStudy(page, {
    consents: { versions, notices, pilot_allowed: false, history: [] }, initial: fixtures.ready.json,
  });
  server.on["/me/consents"] = async (route) => {
    const body = route.request().postDataJSON();
    if (body) {
      const row = granted.find((item) => item.type === body.type)!;
      const history = [...server.consents.history, row];
      server.consents = { versions, notices, history, pilot_allowed: history.length === 3 };
    }
    await route.fulfill({ json: server.consents });
  };
  await page.goto("/study");
  await expect(page.getByRole("heading", { name: "ความยินยอม" })).toBeVisible();
  await expect(part(page, "รอบแรก")).toHaveCount(0);
  expect(server.requests.some(({ path }) => path.startsWith("/study"))).toBe(false);
  await expect(page.getByRole("heading", { name: "PRIVACY-HEADING" })).toBeVisible();
  for (const [label, notice] of [
    ["ข้อตกลงการเข้าร่วม", "TERMS-TEXT"], ["ประกาศความเป็นส่วนตัว", "PRIVACY-TEXT"], ["ความยินยอมเข้าร่วมวิจัย", "RESEARCH-TEXT"],
  ]) {
    await expect(page.getByText(notice)).toBeVisible(); // the full text comes before the choice
    await page.getByRole("button", { name: `ยินยอม ${label}`, exact: true }).click();
    await expect(page.getByText(notice)).toBeHidden();
    await page.getByText(`อ่าน${label}ฉบับเต็ม`).click(); // still available after accepting
    await expect(page.getByText(notice)).toBeVisible();
  }
  await expect(part(page, "รอบติดตามผล")).toContainText("ยังไม่เปิด");
  await expect(page.getByRole("button", { name: "เริ่มรอบติดตามผล" })).toHaveCount(0);

  server.on["/study/initial/start"] = (route) => {
    server.initial = openSession();
    return route.fulfill({ json: server.initial as object });
  };
  await page.getByRole("button", { name: "เริ่มรอบแรก" }).click();
  await expect(page.getByText("PRIVATE-STATEMENT")).toBeVisible();
});

for (const hasTouch of [true, false]) {
  test.describe(hasTouch ? "keyboard with the plain editor" : "keyboard with the full editor", () => {
    test.use({ hasTouch });

    test("focus is never lost from consent to the end of the round", async ({ page }) => {
      const server = await mockStudy(page, {
        consents: { versions, notices, pilot_allowed: false, history: [] }, initial: fixtures.ready.json,
      });
      const slow = () => new Promise((resolve) => setTimeout(resolve, 200));
      server.on["/me/consents"] = async (route) => {
        const body = route.request().postDataJSON();
        if (body) {
          await slow();
          const history = [...server.consents.history, granted.find((item) => item.type === body.type)!];
          server.consents = { versions, notices, history, pilot_allowed: history.length === 3 };
        }
        await route.fulfill({ json: server.consents });
      };
      server.on["/study/initial/start"] = async (route) => {
        await slow();
        server.initial = openSession();
        await route.fulfill({ json: server.initial as object });
      };
      server.on["/study/initial/submissions"] = async (route) => {
        await slow();
        await route.fulfill({ status: 202, json: attempt() });
      };
      server.result = attempt(); // still in the queue
      const press = async (name: string) => { // twice, as an impatient person does
        const button = page.getByRole("button", { name, exact: true });
        await button.focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press("Enter");
        return button;
      };
      const posts = (path: string) => server.requests.filter((item) => item.path === path && item.method === "POST").length;

      await page.goto("/study");
      await press("ยินยอม ข้อตกลงการเข้าร่วม");
      await expect(page.getByRole("listitem").filter({ hasText: "PRIVACY-TEXT" }).last()).toBeVisible();
      await expect(page.locator("li:focus")).toContainText("PRIVACY-HEADING");
      await page.keyboard.press("Enter"); // must not accept a text that was only just shown
      await press("ยินยอม ประกาศความเป็นส่วนตัว");
      await expect(page.locator("li:focus")).toContainText("RESEARCH-TEXT");
      expect(posts("/me/consents")).toBe(2);
      await press("ยินยอม ความยินยอมเข้าร่วมวิจัย");
      const heading = page.getByRole("heading", { name: "รอบแรก", exact: true });
      await expect(heading).toBeFocused();

      await press("เริ่มรอบแรก");
      await expect(page.getByText("PRIVATE-STATEMENT")).toBeVisible();
      await expect(heading).toBeFocused();
      expect(posts("/study/initial/start")).toBe(1);

      const submit = await press("ส่งตรวจ");
      await expect.poll(() => server.requests.some(({ path }) => path === "/study/attempts/a1")).toBe(true);
      await page.keyboard.press("Enter"); // the judge still works on the first one
      await expect(submit).toBeFocused();
      server.result = attempt({ status: "wrong_answer", hidden_summary: { passed: 1, total: 2 } });
      await expect(part(page, "รอบแรก")).toContainText("ผ่าน 1 / 2");
      await expect(submit).toBeFocused();
      expect(posts("/study/initial/submissions")).toBe(1);

      server.result = attempt({ status: "accepted", hidden_summary: { passed: 2, total: 2 } });
      server.initial = { ...openSession(), state: "passed", closed_at: new Date().toISOString(), submissions_left: 3 };
      await page.keyboard.press("Enter");
      await expect(submit).toHaveCount(0);
      await expect(heading).toBeFocused();
    });
  });
}

test("no press sends when no submission is left", async ({ page }) => {
  const server = await mockStudy(page, { initial: openSession({ submissions_left: 0 }) });
  await page.goto("/study");
  const submit = part(page, "รอบแรก").getByRole("button", { name: "ส่งตรวจ", exact: true });
  await submit.focus();
  await page.keyboard.press("Enter");
  await expect(submit).toBeFocused();
  expect(server.requests.some(({ method }) => method === "POST")).toBe(false);
});

test("runs, retries a lost submission with the same key and closes on a pass", async ({ page }) => {
  const server = await mockStudy(page);
  server.on["/study/initial/runs"] = (route) => {
    server.result = attempt({ id: "r1", kind: "run", status: "wrong_answer", submissions_left: 5,
      visible_results: [{ example: 1, status: "wrong_answer", stdout: "4" }] });
    return route.fulfill({ status: 202, json: attempt({ id: "r1", kind: "run", submissions_left: 5 }) });
  };
  let sent = 0;
  server.on["/study/initial/submissions"] = (route) => {
    sent += 1;
    if (sent === 1) return route.abort();
    server.result = attempt({ status: "accepted", hidden_summary: { passed: 2, total: 2 } });
    server.initial = { ...openSession(), state: "passed", closed_at: new Date().toISOString(), submissions_left: 4 };
    return route.fulfill({ status: 202, json: attempt() });
  };
  await page.goto("/study");
  const round = part(page, "รอบแรก");
  await writeCode(page, "int main() {}");
  await round.getByRole("button", { name: "รันตัวอย่าง" }).click();
  await expect(round.getByText("ผลลัพธ์ที่ได้ (stdout)")).toBeVisible();
  await expect(round).toContainText("ส่งตรวจได้อีก 5 ครั้ง");

  const submit = round.getByRole("button", { name: "ส่งตรวจ", exact: true });
  await submit.click();
  await expect(round).toContainText("ส่งคำขอไม่สำเร็จ");
  await submit.click();
  await expect(round).toContainText("ผ่านแล้ว จบรอบนี้");
  await expect(round).toContainText("ผ่าน 2 / 2");
  await expect(submit).toHaveCount(0);
  await expect(page.getByText("PRIVATE-STATEMENT")).toHaveCount(0);
  const keys = server.requests.filter(({ path }) => path.endsWith("/submissions")).map(({ body }) => body?.request_id);
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
});

test("restores the draft and the latest result after a refresh", async ({ page }) => {
  const server = await mockStudy(page);
  await page.goto("/study");
  await writeCode(page, "// my work");
  server.initial = openSession({ submissions_left: 0, latest: { submission: "a1" } });
  server.result = attempt({ status: "wrong_answer", submissions_left: 0, hidden_summary: { passed: 1, total: 2 },
    misconceptions: [{ code: "x", label: "ป้ายจำลอง" }] });
  await page.reload();
  const round = part(page, "รอบแรก");
  await expect(page.locator("#code-editor")).toHaveValue("// my work");
  await expect(round).toContainText("ป้ายจำลอง");
  await expect(round.getByRole("button", { name: "ส่งตรวจ", exact: true })).toBeDisabled();
  await expect(round.getByRole("button", { name: "รันตัวอย่าง" })).toBeEnabled();
});

test("a new browser tab gets unsent code back, and the next participant finds none", async ({ page, context }) => {
  await mockStudy(page);
  await page.goto("/study");
  await writeCode(page, "// unsent work");
  await page.close();

  const again = await context.newPage();
  const server = await mockStudy(again);
  await again.goto("/study");
  await expect(again.locator("#code-editor")).toHaveValue("// unsent work");

  server.on["/me"] = (route) => route.fulfill({ json: { ...student, id: 77 } }); // 77 also starts with 7
  await again.reload();
  await expect(again.locator("#code-editor")).toHaveValue("// starter");
  const stored = () => again.evaluate(() => JSON.stringify(window.localStorage));
  await expect.poll(stored).not.toContain("unsent work");

  await writeCode(again, "// second person");
  expect(await stored()).toContain("second person");
  server.initial = fixtures.expired.json;
  await again.reload();
  await expect(part(again, "รอบแรก")).toContainText("หมดเวลาแล้ว");
  await expect.poll(stored).not.toContain("second person");
});

test("shows the three AI steps in order for the submitted code", async ({ page }) => {
  const steps = ["แนวคิดจำลอง", "จุดจำลอง", "ขั้นตอนจำลอง"];
  const failed = attempt({ status: "wrong_answer", hints: [], visible_results: [{ example: 1, status: "wrong_answer", stdout: "4" }] });
  const server = await mockStudy(page, { initial: openSession({ code_help: true }), result: failed });
  server.on["/study/initial/submissions"] = (route) => route.fulfill({ status: 202, json: failed });
  let calls = 0;
  server.on["/study/attempts/a1/hints"] = (route) => {
    calls += 1;
    if (calls === 1) return route.fulfill({ status: 503, json: {} });
    return route.fulfill({ json: { hints: steps.slice(0, route.request().postDataJSON().level) } });
  };
  await page.goto("/study");
  const round = part(page, "รอบแรก");
  await writeCode(page, "// sent");
  await expect(round.getByRole("button", { name: /ดูขั้นที่/ })).toHaveCount(0);
  await round.getByRole("button", { name: "ส่งตรวจ", exact: true }).click();
  await round.getByRole("button", { name: "ดูขั้นที่ 1: แนวคิด" }).click();
  await expect(round).toContainText("กรุณาลองใหม่");
  await writeCode(page, "// edited later");
  for (const [index, name] of ["แนวคิด", "จุดที่ควรดู", "ขั้นตอนถัดไป"].entries()) {
    const button = round.getByRole("button", { name: `ดูขั้นที่ ${index + 1}: ${name}` });
    if (index === 0) { await button.focus(); await page.keyboard.press("Enter"); } // Safari does not focus a button on click
    else {
      await expect(button).toBeFocused(); // keyboard users stay on the button
      await page.keyboard.press("Enter");
    }
    await expect(round).toContainText(steps[index]);
  }
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  await expect(round.getByRole("button", { name: /ดูขั้นที่/ })).toHaveCount(0);
  const asked = server.requests.filter(({ path }) => path.endsWith("/hints")).map(({ body }) => body);
  expect(asked).toEqual([1, 1, 2, 3].map((level) => (level === 1 ? { level, source_code: "// sent" } : { level })));

  server.initial = openSession({ code_help: true, latest: { submission: "a1" } });
  server.result = { ...failed, hints: steps.slice(0, 2) };
  await page.reload();
  await expect(round).toContainText(steps[1]);
  await expect(round.getByRole("button", { name: "ดูขั้นที่ 3: ขั้นตอนถัดไป" })).toBeVisible();
  server.initial = openSession({ latest: { submission: "a1" } }); // help is off
  await page.reload();
  await expect(round).toContainText("คำตอบไม่ถูกต้อง");
  await expect(round).not.toContainText("คำใบ้");
});

test("hints keep the submitted code after a failed Submit and a refresh", async ({ page }) => {
  const failed = attempt({ status: "wrong_answer", hints: [], visible_results: [{ example: 1, status: "wrong_answer", stdout: "4" }] });
  const server = await mockStudy(page, { initial: openSession({ code_help: true, latest: { submission: "a1" } }), result: failed });
  let sent = 0;
  server.on["/study/initial/submissions"] = (route) => {
    sent += 1;
    return sent === 1 ? route.fulfill({ status: 202, json: failed }) : route.fulfill({ status: 503, json: {} });
  };
  server.on["/study/attempts/a1/hints"] = (route) => route.fulfill({ json: { hints: ["แนวคิดจำลอง"] } });
  await page.goto("/study");
  const round = part(page, "รอบแรก");
  const submit = round.getByRole("button", { name: "ส่งตรวจ", exact: true });
  await writeCode(page, "// first");
  await submit.click();
  await expect(round.getByRole("button", { name: /ดูขั้นที่ 1/ })).toBeVisible();
  await writeCode(page, "// second");
  await submit.click();
  await expect(round).toContainText("กรุณาลองใหม่");
  await page.reload();
  await expect(page.locator("#code-editor")).toHaveValue("// second");
  await round.getByRole("button", { name: /ดูขั้นที่ 1/ }).click();
  await expect(round).toContainText("แนวคิดจำลอง");
  expect(server.requests.at(-1)?.body).toEqual({ level: 1, source_code: "// first" });
});

test("starting the follow-up removes labels from the first round", async ({ page }) => {
  const server = await mockStudy(page, {
    initial: { ...openSession({ latest: { submission: "a1" } }), state: "finish", closed_at: new Date().toISOString() },
    follow_up: fixtures.ready.json,
    result: attempt({ status: "wrong_answer", misconceptions: [{ code: "x", label: "ป้ายจำลอง" }] }),
  });
  server.on["/study/follow_up/start"] = (route) => route.fulfill({ json: openSession() });
  await page.goto("/study");
  await expect(page.getByText("ป้ายจำลอง")).toBeVisible();
  await page.getByRole("button", { name: "เริ่มรอบติดตามผล" }).click();
  await expect(page.getByText("PRIVATE-STATEMENT")).toBeVisible();
  await expect(page.getByText("ป้ายจำลอง")).toHaveCount(0);
});

test("the server ends the round when time runs out", async ({ page }) => {
  const server = await mockStudy(page);
  server.initial = openSession({ deadline_at: new Date(Date.now() + 3000).toISOString() });
  await page.goto("/study");
  await expect(page.getByText("PRIVATE-STATEMENT")).toBeVisible();
  server.initial = fixtures.expired.json;
  await expect(part(page, "รอบแรก")).toContainText("หมดเวลาแล้ว", { timeout: 15_000 });
  await expect(page.getByText("PRIVATE-STATEMENT")).toHaveCount(0);
  await expect(page.locator("#code-editor")).toHaveCount(0);
});

test("the follow-up offers no help or labels", async ({ page }) => {
  const server = await mockStudy(page, {
    initial: fixtures.expired.json, follow_up: fixtures.ready.json,
    result: attempt({ phase: "follow_up", status: "wrong_answer", misconceptions: undefined }),
  });
  server.on["/study/follow_up/start"] = (route) => {
    server.follow_up = openSession({ latest: { submission: "a1" } });
    return route.fulfill({ json: server.follow_up as object });
  };
  await page.goto("/study");
  const round = part(page, "รอบติดตามผล");
  await round.getByRole("button", { name: "เริ่มรอบติดตามผล" }).click();
  await expect(round.getByText("PRIVATE-STATEMENT")).toBeVisible();
  await expect(round).toContainText("คำตอบไม่ถูกต้อง");
  await expect(round).not.toContainText("ลองตรวจ"); // result cards must not advise either
  await expect(round).not.toContainText("จุดที่ควรทบทวน");
  await expect(page.getByRole("button", { name: /คำใบ้|ผู้ช่วย/ })).toHaveCount(0);
  expect(server.requests.filter(({ path }) => /hints|chat|tutor/.test(path))).toEqual([]);
});

for (const [name, text] of [["missed", "เลยช่วงเวลาที่เปิดให้ทำแล้ว"], ["interrupted", "รอบนี้หยุดเพราะระบบขัดข้อง"]] as const) {
  test(`shows a ${name} round without any way to start or submit`, async ({ page }) => {
    await mockStudy(page, name === "missed"
      ? { initial: fixtures.expired.json, follow_up: fixtures.missed.json }
      : { initial: fixtures.interrupted.json });
    await page.goto("/study");
    await expect(part(page, name === "missed" ? "รอบติดตามผล" : "รอบแรก")).toContainText(text);
    await expect(page.getByRole("button", { name: /^เริ่ม|^ส่งตรวจ|^รันตัวอย่าง/ })).toHaveCount(0);
  });
}

test("consent loss clears private work and drops a late result", async ({ page }) => {
  const server = await mockStudy(page);
  await page.goto("/study");
  await writeCode(page, "// secret draft");
  let release = () => {};
  const waiting = new Promise<void>((resolve) => { release = resolve; });
  server.on["/study/initial/submissions"] = async (route) => {
    await waiting;
    await route.fulfill({ status: 202, json: attempt({ status: "accepted", hidden_summary: { passed: 2, total: 2 } }) }).catch(() => {});
  };
  await part(page, "รอบแรก").getByRole("button", { name: "ส่งตรวจ", exact: true }).click();
  server.on["/me/consents/3/withdraw"] = (route) => route.fulfill({ json: {
    versions, pilot_allowed: false,
    history: granted.map((row) => (row.id === 3 ? { ...row, withdrawn_at: "2027-02-04T09:00:00Z" } : row)),
  } });
  let warning = "";
  page.once("dialog", (dialog) => { warning = dialog.message(); return dialog.accept(); });
  await page.getByRole("button", { name: /^ถอนความยินยอม ความยินยอมเข้าร่วมวิจัย/ }).click();
  expect(warning).toContain("ลบถาวร");
  await expect(page.getByText("คุณถอนความยินยอมแล้ว")).toBeVisible();
  release();
  await expect(page.getByText("PRIVATE-STATEMENT")).toHaveCount(0);
  await expect(page.locator("#code-editor")).toHaveCount(0);
  await expect(page.getByText("ผ่าน 2 / 2")).toHaveCount(0);
  expect(await page.evaluate(() => JSON.stringify(window.localStorage))).not.toContain("secret draft");
  await expect(page.getByRole("button", { name: /^ถอนความยินยอม ข้อตกลงการเข้าร่วม/ })).toBeVisible();
});

test("nobody can accept a notice that is not shown", async ({ page }) => {
  await mockStudy(page, { consents: { versions, notices: { terms: "TERMS-TEXT" }, pilot_allowed: false, history: [] } });
  await page.goto("/study");
  await expect(page.getByRole("button", { name: /^ยินยอม / })).toHaveCount(1);
  await expect(page.getByText("ยังโหลดข้อความฉบับนี้ไม่ได้", { exact: false })).toHaveCount(2);
});

test("a new notice closes the round until it is accepted", async ({ page }) => {
  const server = await mockStudy(page);
  await page.goto("/study");
  await expect(page.getByText("PRIVATE-STATEMENT")).toBeVisible();
  server.on["/study/initial/runs"] = (route) => route.fulfill(fixtures.denied);
  await writeCode(page, "int x;");
  await part(page, "รอบแรก").getByRole("button", { name: "รันตัวอย่าง" }).click();
  await expect(page.getByText("ไม่มีสิทธิ์เข้าถึงการศึกษาในขณะนี้", { exact: false })).toBeVisible();
  await expect(page.getByText("PRIVATE-STATEMENT")).toHaveCount(0);
  server.consents = { versions: { ...versions, privacy: "2" }, notices: { ...notices, privacy: "NEW-PRIVACY-TEXT" }, pilot_allowed: false, history: granted };
  await page.getByRole("button", { name: "ตรวจสอบอีกครั้ง" }).click();
  await expect(page.getByText("NEW-PRIVACY-TEXT")).toBeVisible();
  await expect(page.getByText("TERMS-TEXT")).toBeHidden();
  await expect(page.getByRole("button", { name: "ยินยอม ประกาศความเป็นส่วนตัว", exact: true })).toBeVisible();
});
