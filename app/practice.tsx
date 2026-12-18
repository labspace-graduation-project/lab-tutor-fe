"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Markdown from "react-markdown";
import { api, ApiError, type CheckFeedback, type CheckItem, type PracticeFeedback, type PracticeSkill } from "./api";
import { ApiNotice, useApiData } from "./api-ui";

export function LabPractice({ courseId, problemId, onSessionExpired }: {
  courseId: number;
  problemId: number;
  onSessionExpired: () => void;
}) {
  const skills = useApiData(useCallback((signal: AbortSignal) => api.practiceSkills(courseId, signal), [courseId]));
  const skill = skills.data?.find((entry) => entry.lab_problem_id === problemId);
  const [activity, setActivity] = useState<"check" | "lesson">();
  const close = () => setActivity(undefined);

  if (skills.error) return <PracticeNotice error={skills.error} retry={skills.retry} onSessionExpired={onSessionExpired} />;
  if (!skill) return null;
  if (activity === "check") {
    return <SkillCheck skill={skill} onLab={close} onLesson={() => setActivity("lesson")} onSessionExpired={onSessionExpired} />;
  }
  if (activity === "lesson") {
    return <SkillLesson skill={skill} onLab={close} onSessionExpired={onSessionExpired} />;
  }
  return (
    <div className="live-actions">
      <button className="secondary-button" onClick={() => setActivity("check")}>เช็กทักษะ</button>
      <button className="secondary-button" onClick={() => setActivity("lesson")}>บทเรียนสั้น</button>
    </div>
  );
}

function SkillCheck({ skill, onLab, onLesson, onSessionExpired }: {
  skill: PracticeSkill;
  onLab: () => void;
  onLesson: () => void;
  onSessionExpired: () => void;
}) {
  const check = useApiData(useCallback((signal: AbortSignal) => api.skillCheck(skill.id, signal), [skill.id]));
  const [index, setIndex] = useState(0);
  const item = check.data?.items[index];

  return (
    <section className="panel practice-panel" aria-labelledby="check-title">
      <PracticeHeading id="check-title">เช็กทักษะ · {skill.name}</PracticeHeading>
      {!check.data ? <PracticeNotice error={check.error} retry={check.retry} onSessionExpired={onSessionExpired} /> : item ? (
        <CheckQuestion key={item.id} item={item} skillId={skill.id} index={index} total={check.data.items.length}
          onNext={() => setIndex((value) => value + 1)} onLab={onLab} onLesson={onLesson} onSessionExpired={onSessionExpired} />
      ) : <p role="status">ยังไม่มีคำถามสำหรับทักษะนี้</p>}
      <div className="live-actions">
        <button className="secondary-button" onClick={onLab}>ข้ามเช็กทักษะ ไปทำแล็บ</button>
      </div>
    </section>
  );
}

function CheckQuestion({ item, skillId, index, total, onNext, onLab, onLesson, onSessionExpired }: {
  item: CheckItem;
  skillId: number;
  index: number;
  total: number;
  onNext: () => void;
  onLab: () => void;
  onLesson: () => void;
  onSessionExpired: () => void;
}) {
  return (
    <>
      <PracticeHeading id="check-question" level={3}>ข้อ {index + 1} จาก {total}</PracticeHeading>
      <p id="check-prompt">{item.prompt}</p>
      {item.code && <pre tabIndex={0} aria-label="โค้ดสำหรับคำถาม"><code>{item.code}</code></pre>}
      <PracticeAnswer<CheckFeedback> promptId="check-prompt" maxLength={200} onSessionExpired={onSessionExpired}
        send={(value, id, signal) => api.answerCheck(skillId, item.id, value, id, signal)}
        next={(result) => result.recommend === "lesson" ? (
          <button className="primary-button" onClick={onLesson}>อ่านบทเรียนสั้น</button>
        ) : result.recommend === "lab" ? (
          <button className="primary-button" onClick={onLab}>ไปทำแล็บ</button>
        ) : index + 1 < total ? (
          <button className="primary-button" onClick={onNext}>ข้อถัดไป</button>
        ) : <p>ทำเช็กทักษะครบแล้ว ไปทำแล็บต่อได้เลย</p>} />
    </>
  );
}

function SkillLesson({ skill, onLab, onSessionExpired }: {
  skill: PracticeSkill;
  onLab: () => void;
  onSessionExpired: () => void;
}) {
  const lesson = useApiData(useCallback((signal: AbortSignal) => api.skillLesson(skill.id, signal), [skill.id]));
  const [index, setIndex] = useState(0);
  const lessons = lesson.data?.lessons;
  const content = lessons?.[index];
  const nextLesson = () => setIndex((value) => value + 1);
  const hasNext = lessons !== undefined && index + 1 < lessons.length;

  return (
    <section className="panel practice-panel" aria-labelledby="lesson-title">
      <PracticeHeading id="lesson-title">บทเรียนสั้น · {skill.name}</PracticeHeading>
      {!lessons ? <PracticeNotice error={lesson.error} retry={lesson.retry} onSessionExpired={onSessionExpired} /> : content ? (
        <Fragment key={content.id}>
          <PracticeHeading id="lesson-unit" level={3}>บทที่ {index + 1} จาก {lessons.length} · {content.title}</PracticeHeading>
          <p>{content.objective}</p>
          <div className="practice-markdown">
            <Markdown skipHtml disallowedElements={["img", "a"]} unwrapDisallowed>{content.body}</Markdown>
          </div>
          <h4>ลองตอบ</h4>
          <p id="lesson-prompt">{content.exercise.prompt}</p>
          <PracticeAnswer<PracticeFeedback> promptId="lesson-prompt" maxLength={200} onSessionExpired={onSessionExpired}
            send={(value, id, signal) => api.completeLesson(skill.id, content.id, value, id, signal)}
            next={() => hasNext && <button className="primary-button" onClick={nextLesson}>บทถัดไป</button>} />
        </Fragment>
      ) : <p role="status">ยังไม่มีบทเรียนสำหรับทักษะนี้</p>}
      <div className="live-actions">
        {hasNext && <button className="secondary-button" onClick={nextLesson}>ข้ามบทนี้</button>}
        <button className="secondary-button" onClick={onLab}>ไปทำแล็บ</button>
      </div>
    </section>
  );
}

function PracticeHeading({ id, level = 2, children }: { id: string; level?: 2 | 3; children: React.ReactNode }) {
  const Tag = level === 2 ? "h2" : "h3";
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <Tag ref={heading} id={id} tabIndex={-1}>{children}</Tag>;
}

function PracticeNotice({ error, retry, onSessionExpired }: {
  error: unknown;
  retry?: () => void;
  onSessionExpired: () => void;
}) {
  if (error instanceof ApiError && error.status === 401) {
    return <ApiNotice error={error} retry={onSessionExpired} />;
  }
  if (error instanceof ApiError && error.status === 409) {
    return <p role="status">ยังทำกิจกรรมนี้ไม่ได้ในขณะนี้</p>;
  }
  return <ApiNotice error={error} retry={retry} />;
}

function PracticeAnswer<T extends PracticeFeedback>({ promptId, maxLength, send, next, onSessionExpired }: {
  promptId: string;
  maxLength?: number;
  send: (value: string, requestId: string, signal: AbortSignal) => Promise<T>;
  next?: (result: T) => React.ReactNode;
  onSessionExpired: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>();
  const [result, setResult] = useState<T>();
  const active = useRef<AbortController | null>(null);
  const lastRequest = useRef<{ answer: string; id: string } | null>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => { if (result) feedback.current?.focus(); }, [result]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!answer.trim() || active.current || result) return;
    const controller = new AbortController();
    const request = lastRequest.current?.answer === answer ? lastRequest.current : { answer, id: crypto.randomUUID() };
    lastRequest.current = request;
    active.current = controller;
    setPending(true);
    setError(undefined);
    try {
      const response = await send(answer, request.id, controller.signal);
      if (!controller.signal.aborted) setResult(response);
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause);
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  if (result) {
    return (
      <div className="practice-feedback">
        <p ref={feedback} tabIndex={-1} role="status">
          <strong>{result.correct ? "ตอบถูก" : "คำตอบยังไม่ถูก"}</strong> {result.explanation}
        </p>
        {next?.(result)}
      </div>
    );
  }
  const canRetry = !(error instanceof ApiError && (error.status === 401 || error.status === 409));
  return (
    <form className="practice-form" onSubmit={submit}>
      <label>คำตอบของคุณ
        <textarea aria-describedby={promptId} required rows={2} maxLength={maxLength} value={answer}
          onChange={(event) => setAnswer(event.target.value)} disabled={pending || !canRetry} />
      </label>
      {error != null && <PracticeNotice error={error} onSessionExpired={onSessionExpired} />}
      <button className="primary-button" type="submit" disabled={pending || !answer.trim() || !canRetry}>
        {pending ? "กำลังส่งคำตอบ…" : error != null && canRetry ? "ลองส่งคำตอบอีกครั้ง" : "ส่งคำตอบ"}
      </button>
      {pending && <p role="status">กำลังตรวจคำตอบ…</p>}
    </form>
  );
}
