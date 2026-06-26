"use client";
import clsx from "clsx";

const CHIPS = [
  "All","Slots","Sports Betting","Poker","Crash Games",
  "Blackjack","Roulette","Live Casino","Baccarat","Big Wins",
  "Bonuses","High Rollers",
];

export default function CategoryFilter({ active, onChange }: { active: string; onChange: (c: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar">
      {CHIPS.map(c => {
        const on = (c === "All" && !active) || active === c;
        return (
          <button
            key={c}
            onClick={() => onChange(c === "All" ? "" : c)}
            className={clsx(
              "shrink-0 h-8 px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
              on
                ? "bg-yt-text text-yt-bg"
                : "bg-yt-surface text-yt-text hover:bg-yt-hover"
            )}
          >
            {c}
          </button>
        );
      })}
    </div>
  );
}
