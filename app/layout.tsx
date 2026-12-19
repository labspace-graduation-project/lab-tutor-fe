import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ได้คิดครู (Lab Tutor) | ฝึกเขียนโค้ด C/C++ พร้อมติวเตอร์ AI",
  description:
    "แพลตฟอร์มฝึกแก้โจทย์โครงสร้างข้อมูลและอัลกอริทึมด้วยภาษา C และ C++ พร้อมการตรวจแบบแยกตัวอย่างและคำใบ้ทีละขั้น",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
