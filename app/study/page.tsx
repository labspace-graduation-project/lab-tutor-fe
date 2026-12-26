import type { Metadata } from "next";
import { Study } from "./study";

export const metadata: Metadata = { title: "การศึกษาวิจัย · Lab Tutor", robots: { index: false } };

export default function StudyPage() {
  return <Study />;
}
