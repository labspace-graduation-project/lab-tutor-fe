import { BarChartIcon, BookOpenIcon, CodeIcon, UserIcon } from "./icons";

export type Screen = "course" | "lab" | "progress" | "profile";

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <CodeIcon size={17} />
      </span>
      <span>Lab Tutor</span>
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

type WorkspaceTab = "problem" | "editor";

export function WorkspaceTabs({ mobileTab, setMobileTab }: {
  mobileTab: WorkspaceTab;
  setMobileTab: (tab: WorkspaceTab) => void;
}) {
  return (
    <div className="workspace-mobile-tabs" role="tablist" aria-label="สลับมุมมอง"
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const editor = event.key === "End" || (event.key !== "Home" && mobileTab === "problem");
        setMobileTab(editor ? "editor" : "problem");
        event.currentTarget.querySelectorAll("button")[editor ? 1 : 0].focus();
      }}>
      <button
        type="button"
        role="tab"
        aria-controls="problem-pane"
        aria-selected={mobileTab === "problem"}
        tabIndex={mobileTab === "problem" ? 0 : -1}
        className={mobileTab === "problem" ? "is-active" : undefined}
        onClick={() => setMobileTab("problem")}
      >
        โจทย์และคำใบ้
      </button>
      <button
        type="button"
        role="tab"
        aria-controls="editor-pane"
        aria-selected={mobileTab === "editor"}
        tabIndex={mobileTab === "editor" ? 0 : -1}
        className={mobileTab === "editor" ? "is-active" : undefined}
        onClick={() => setMobileTab("editor")}
      >
        โค้ดและผลตรวจ
      </button>
    </div>
  );
}
