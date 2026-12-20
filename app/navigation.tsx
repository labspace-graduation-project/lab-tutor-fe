import { BarChartIcon, BookOpenIcon, CodeIcon, UserIcon } from "./icons";

export type Screen = "course" | "lab" | "progress" | "profile";

export function Brand({ showSubtitle = false }: { showSubtitle?: boolean }) {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <CodeIcon size={17} />
      </span>
      <span>ได้คิดครู</span>
      {showSubtitle && <span className="brand-sub">Lab Tutor</span>}
    </span>
  );
}

const items: { screen: Screen; label: string; icon: typeof BookOpenIcon }[] = [
  { screen: "course", label: "รายวิชา", icon: BookOpenIcon },
  { screen: "lab", label: "โจทย์", icon: CodeIcon },
  { screen: "progress", label: "ความก้าวหน้า", icon: BarChartIcon },
  { screen: "profile", label: "โปรไฟล์", icon: UserIcon },
];

export function Navigation({ screen, onNavigate, hasProblem = true, hasProfile = false }: {
  screen: Screen;
  onNavigate: (screen: Screen) => void;
  hasProblem?: boolean;
  hasProfile?: boolean;
}) {
  return (
    <nav className="sidebar" aria-label="เมนูหลัก">
      <span className="sidebar-label">เมนูการเรียน</span>
      {items
        .filter((item) => item.screen !== "lab" || hasProblem)
        .filter((item) => item.screen !== "profile" || hasProfile)
        .map(({ screen: id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`sidebar-item${screen === id ? " selected" : ""}`}
            aria-current={screen === id ? "page" : undefined}
            onClick={() => onNavigate(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
    </nav>
  );
}
