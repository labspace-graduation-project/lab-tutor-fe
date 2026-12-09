export type Screen = "course" | "lab" | "progress";

export function Brand() {
  return <span className="brand"><span className="brand-icon" aria-hidden="true">&lt;&gt;</span> ได้คิดครู</span>;
}

const items: { screen: Screen; label: string; icon: string }[] = [
  { screen: "course", label: "รายวิชา", icon: "⌂" },
  { screen: "lab", label: "โจทย์", icon: "▦" },
  { screen: "progress", label: "ความก้าวหน้า", icon: "▣" },
];

export function Navigation({ screen, onNavigate, hasProblem = true }: {
  screen: Screen;
  onNavigate: (screen: Screen) => void;
  hasProblem?: boolean;
}) {
  return (
    <nav className="sidebar mock-nav" aria-label="เมนูหลัก">
      {items.filter((item) => item.screen !== "lab" || hasProblem).map((item) => (
        <button key={item.screen} className={screen === item.screen ? "selected" : undefined}
          aria-current={screen === item.screen ? "page" : undefined} onClick={() => onNavigate(item.screen)}>
          <span aria-hidden="true">{item.icon}</span> {item.label}
        </button>
      ))}
    </nav>
  );
}
