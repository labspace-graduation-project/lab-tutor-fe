"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "./api";
import { ArrowLeftIcon, CheckCircleIcon, LoaderIcon } from "./icons";
import { useSubmit } from "./password-form";

export function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [sent, setSent] = useState(false);
  const { pending, error, perform } = useSubmit();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const username = String(new FormData(event.currentTarget).get("username"));
    void perform(async (signal) => {
      await api.forgotPassword(username, signal);
      if (!signal.aborted) setSent(true);
    }, (status) => status === 503 ? "ส่งอีเมลตั้งรหัสผ่านใหม่ไม่ได้ในขณะนี้ กรุณาลองใหม่ภายหลัง" : "");
  }

  return (
    <div className="password-flow">
      {sent ? (
        // Same text whether or not the account exists.
        <p className="notice notice-success" role="status">
          <span className="notice-body">
            <CheckCircleIcon size={18} className="notice-icon" />
            <span>หากบัญชีนี้มีอีเมลกู้คืน เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ให้แล้ว ลิงก์ใช้ได้ 15 นาที</span>
          </span>
        </p>
      ) : (
        <form onSubmit={submit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="forgot-username">ชื่อผู้ใช้</label>
            <input
              id="forgot-username"
              name="username"
              autoComplete="username"
              autoCapitalize="off"
              spellCheck={false}
              required
              disabled={pending}
              pattern="[A-Za-z0-9_]{3,32}"
            />
          </div>
          <button type="submit" className="primary-button" disabled={pending}>
            {pending && <LoaderIcon size={15} />}
            <span>ส่งลิงก์ตั้งรหัสผ่านใหม่</span>
          </button>
        </form>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <button type="button" className="ghost-button btn-sm" style={{ justifySelf: "start" }} disabled={pending} onClick={onBack}>
        <ArrowLeftIcon size={15} /> ย้อนกลับ
      </button>
    </div>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const { pending, error, perform } = useSubmit();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    void perform(async (signal) => {
      await api.resetPassword(token, password, signal);
      if (!signal.aborted) setDone(true);
    }, (status) => status === 422
      ? "ลิงก์ไม่ถูกต้องหรือหมดอายุ หรือรหัสผ่านไม่ได้มี 15–128 ตัวอักษร"
      : "");
  }

  return (
    <div className="password-flow">
      {done ? (
        <p className="notice notice-success" role="status">ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่</p>
      ) : !token ? (
        <p className="notice notice-error" role="alert">ลิงก์ไม่ถูกต้อง กรุณาขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง</p>
      ) : (
        <form onSubmit={submit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="new-password">รหัสผ่านใหม่</label>
            <input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              disabled={pending}
              aria-describedby="new-password-rule"
            />
            <span className="auth-hint" id="new-password-rule">ใช้รหัสผ่าน 15–128 ตัวอักษร</span>
          </div>
          <button type="submit" className="primary-button" disabled={pending}>
            {pending && <LoaderIcon size={15} />}
            <span>ตั้งรหัสผ่านใหม่</span>
          </button>
        </form>
      )}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <Link className="ghost-button btn-sm" style={{ justifySelf: "start" }} href="/">
        <ArrowLeftIcon size={15} /> ไปหน้าเข้าสู่ระบบ
      </Link>
    </div>
  );
}
