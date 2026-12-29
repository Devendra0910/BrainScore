function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7">
      <path
        d="M12 20 C4 14 2 9.5 2 6.8 C2 4.2 4.1 2 6.7 2 C8.6 2 10.4 3.2 12 5.3 C13.6 3.2 15.4 2 17.3 2 C19.9 2 22 4.2 22 6.8 C22 9.5 20 14 12 20 Z"
        fill={filled ? "#ef4444" : "none"}
        stroke={filled ? "#ef4444" : "#d6d3d1"}
        strokeWidth={filled ? 0 : 2}
      />
    </svg>
  );
}

export function LivesDisplay({ lives, maxLives }: { lives: number; maxLives: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${lives} of ${maxLives} lives remaining`}>
      {Array.from({ length: maxLives }, (_, i) => (
        <Heart key={i} filled={i < lives} />
      ))}
    </div>
  );
}
