"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Markdown from "react-markdown";
import { api, ApiError, type CheckFeedback, type CheckItem, type PracticeFeedback, type PracticeSkill } from "./api";
import { ApiNotice, useApiData } from "./api-ui";
import { ArrowRightIcon, BookOpenIcon, CheckCircleIcon, CompassIcon, LoaderIcon, XCircleIcon } from "./icons";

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
    <div className="practice-banner">
      <div className="practice-banner-text">
        <strong>เตรียมความพร้อมก่อนทำแล็บ · {skill.name}</strong>
        <small>เลือกเช็กทักษะหรืออ่านบทเรียนสั้นๆ ได้ตามต้องการ (ไม่บังคับ)</small>
      </div>
      <div className="button-group" style={{ gap: 8 }}>
        <button type="button" className="secondary-button btn-sm" onClick={() => setActivity("check")}>
          <CompassIcon size={14} /> เช็กทักษะ
        </button>
        <button type="button" className="secondary-button btn-sm" onClick={() => setActivity("lesson")}>
          <BookOpenIcon size={14} /> บทเรียนสั้น
        </button>
      </div>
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
        <CheckQuestion
          key={item.id}
          item={item}
          skillId={skill.id}
          index={index}
          total={check.data.items.length}
          onNext={() => setIndex((value) => value + 1)}
          onLab={onLab}
          onLesson={onLesson}
          onSessionExpired={onSessionExpired}
        />
      ) : <p role="status">ยังไม่มีคำถามสำหรับทักษะนี้</p>}
      <div>
        <button type="button" className="ghost-button btn-sm" onClick={onLab}>ข้ามเช็กทักษะ ไปทำแล็บ</button>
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
      <p id="check-prompt" style={{ color: "var(--ink-secondary)" }}>{item.prompt}</p>
      {item.code && <pre tabIndex={0} aria-label="โค้ดสำหรับคำถาม"><code>{item.code}</code></pre>}
      <PracticeAnswer<CheckFeedback>
        promptId="check-prompt"
        maxLength={200}
        onSessionExpired={onSessionExpired}
        send={(value, id, signal) => api.answerCheck(skillId, item.id, value, id, signal)}
        next={(result) => result.recommend === "lesson" ? (
          <button type="button" className="primary-button btn-sm" onClick={onLesson}>อ่านบทเรียนสั้น <ArrowRightIcon size={14} /></button>
        ) : result.recommend === "lab" ? (
          <button type="button" className="primary-button btn-sm" onClick={onLab}>ไปทำแล็บ <ArrowRightIcon size={14} /></button>
        ) : index + 1 < total ? (
          <button type="button" className="primary-button btn-sm" onClick={onNext}>ข้อถัดไป <ArrowRightIcon size={14} /></button>
        ) : <p style={{ fontSize: "var(--text-sm)", color: "var(--success)", fontWeight: 600 }}>ทำเช็กทักษะครบแล้ว ไปทำแล็บต่อได้เลย</p>}
      />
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
          <p className="tag-chip" style={{ width: "fit-content" }}>{content.objective}</p>
          <div className="practice-markdown">
            <Markdown skipHtml disallowedElements={["img", "a"]} unwrapDisallowed>{content.body}</Markdown>
          </div>
          <h4 style={{ fontSize: "var(--text-sm)", fontWeight: 700 }}>ลองตอบ</h4>
          <p id="lesson-prompt" style={{ color: "var(--ink-secondary)" }}>{content.exercise.prompt}</p>
          <PracticeAnswer<PracticeFeedback>
            promptId="lesson-prompt"
            maxLength={200}
            onSessionExpired={onSessionExpired}
            send={(value, id, signal) => api.completeLesson(skill.id, content.id, value, id, signal)}
            next={() => hasNext && <button type="button" className="primary-button btn-sm" onClick={nextLesson}>บทถัดไป <ArrowRightIcon size={14} /></button>}
          />
        </Fragment>
      ) : <p role="status">ยังไม่มีบทเรียนสำหรับทักษะนี้</p>}
      <div className="button-group">
        {hasNext && <button type="button" className="secondary-button btn-sm" onClick={nextLesson}>ข้ามบทนี้</button>}
        <button type="button" className="ghost-button btn-sm" onClick={onLab}>ไปทำแล็บ</button>
      </div>
    </section>
  );
}

function PracticeHeading({ id, level = 2, children }: { id: string; level?: 2 | 3; children: React.ReactNode }) {
  const Tag = level === 2 ? "h2" : "h3";
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <Tag ref={heading} id={id} tabIndex={-1} style={{ fontSize: level === 2 ? "var(--text-md)" : "var(--text-sm)", fontWeight: 700 }}>{children}</Tag>;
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
    return <p className="notice notice-warning" role="status">ยังทำกิจกรรมนี้ไม่ได้ในขณะนี้</p>;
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
  const feedback = useRef<HTMLDivElement>(null);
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
    const Icon = result.correct ? CheckCircleIcon : XCircleIcon;
    return (
      <div style={{ display: "grid", gap: 10, justifyItems: "start" }}>
        <div
          ref={feedback}
          tabIndex={-1}
          role="status"
          className={`notice ${result.correct ? "notice-success" : "notice-warning"}`}
          style={{ width: "100%" }}
        >
          <div className="notice-body">
            <Icon size={18} className="notice-icon" />
            <div className="notice-text">
              <strong>{result.correct ? "ตอบถูก" : "คำตอบยังไม่ถูก"}</strong>
              <span>{result.explanation}</span>
            </div>
          </div>
        </div>
        {next?.(result)}
      </div>
    );
  }
  const canRetry = !(error instanceof ApiError && (error.status === 401 || error.status === 409));
  return (
    <form className="practice-form" onSubmit={submit}>
      <label>
        <span>คำตอบของคุณ</span>
        <textarea
          className="text-area"
          aria-describedby={promptId}
          required
          rows={2}
          maxLength={maxLength}
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          disabled={pending || !canRetry}
        />
      </label>
      {error != null && <PracticeNotice error={error} onSessionExpired={onSessionExpired} />}
      <button className="primary-button btn-sm" type="submit" disabled={pending || !answer.trim() || !canRetry}>
        {pending && <LoaderIcon size={14} />}
        <span>{pending ? "กำลังส่งคำตอบ…" : error != null && canRetry ? "ลองส่งคำตอบอีกครั้ง" : "ส่งคำตอบ"}</span>
      </button>
    </form>
  );
}
