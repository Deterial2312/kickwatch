"use client";

const CHIPS = [
  { label: "All",           emoji: "🏠" },
  { label: "Slots",         emoji: "🎰" },
  { label: "Sports Betting",emoji: "🏆" },
  { label: "Poker",         emoji: "🃏" },
  { label: "Crash Games",   emoji: "⚡" },
  { label: "Blackjack",     emoji: "🎴" },
  { label: "Roulette",      emoji: "🎡" },
  { label: "Live Casino",   emoji: "🎲" },
  { label: "Baccarat",      emoji: "💎" },
  { label: "Big Wins",      emoji: "💰" },
  { label: "High Rollers",  emoji: "👑" },
];

export default function CategoryFilter({ active, onChange }: { active: string; onChange: (c: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar">
      {CHIPS.map(({ label, emoji }) => {
        const on = (label === "All" && !active) || active === label;
        return (
          <button
            key={label}
            onClick={() => onChange(label === "All" ? "" : label)}
            aria-label={`Filter by ${label}`}
            aria-pressed={on}
            className="shrink-0 h-8 px-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5"
            style={on
              ? {background:"#f1f1f1", color:"#0f0f0f"}
              : {background:"rgba(255,255,255,0.08)", color:"#f1f1f1", border:"1px solid rgba(255,255,255,0.06)"}}
          >
            <span className="text-xs" aria-hidden="true">{emoji}</span>
            {label}
          </button>
        );
      })}
    </div>
  );
}
