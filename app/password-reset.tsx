"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "./api";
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
        <p role="status">หากบัญชีนี้มีอีเมลกู้คืน เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ให้แล้ว ลิงก์ใช้ได้ 15 นาที</p>
      ) : (
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="forgot-username">ชื่อผู้ใช้</label>
          <input id="forgot-username" name="username" autoComplete="username" autoCapitalize="off" spellCheck={false}
            required disabled={pending} pattern="[A-Za-z0-9_]{3,32}" />
          <button type="submit" className="primary-button" disabled={pending}>ส่งลิงก์ตั้งรหัสผ่านใหม่</button>
        </form>
      )}
      {pending && <p role="status">กำลังดำเนินการ…</p>}
      {error && <p className="notice" role="alert">{error}</p>}
      <button className="secondary-button" disabled={pending} onClick={onBack}>ย้อนกลับ</button>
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
        <p role="status">ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่</p>
      ) : !token ? (
        <p role="alert">ลิงก์ไม่ถูกต้อง กรุณาขอลิงก์ตั้งรหัสผ่านใหม่อีกครั้ง</p>
      ) : (
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="new-password">รหัสผ่านใหม่</label>
          <input id="new-password" name="password" type="password" autoComplete="new-password"
            required disabled={pending} aria-describedby="new-password-rule" />
          <p id="new-password-rule">ใช้รหัสผ่าน 15–128 ตัวอักษร</p>
          <button type="submit" className="primary-button" disabled={pending}>ตั้งรหัสผ่านใหม่</button>
        </form>
      )}
      {pending && <p role="status">กำลังดำเนินการ…</p>}
      {error && <p className="notice" role="alert">{error}</p>}
      <Link className="brand" href="/">ไปหน้าเข้าสู่ระบบ</Link>
    </div>
  );
}
