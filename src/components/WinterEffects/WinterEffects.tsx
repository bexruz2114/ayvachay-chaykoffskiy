interface SnowflakeItem {
  id: number;
  left: string;
  delay: string;
  duration: string;
  fontSize: string;
  opacity: number;
  glyph: string;
  isGold: boolean;
}

const snowflakes: SnowflakeItem[] = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(i * 37 + 11) % 100}%`,
  delay: `${(i * 1.35) % 12}s`,
  duration: `${10 + (i % 8)}s`,
  fontSize: `${12 + (i % 4) * 5}px`,
  opacity: 0.28 + (i % 5) * 0.12,
  glyph: i % 5 === 0 ? '✦' : '❄',
  isGold: i % 5 === 0,
}));

export default function WinterEffects() {
  return (
    <div className="winter-effects" aria-hidden="true">
      {snowflakes.map((snow) => (
        <span
          key={snow.id}
          className={`winter-snowflake ${snow.isGold ? 'winter-sparkle--gold' : ''}`}
          style={{
            left: snow.left,
            animationDelay: snow.delay,
            animationDuration: snow.duration,
            fontSize: snow.fontSize,
            opacity: snow.opacity,
          }}
        >
          {snow.glyph}
        </span>
      ))}
    </div>
  );
}