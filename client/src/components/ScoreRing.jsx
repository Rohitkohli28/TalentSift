import { useEffect, useState } from 'react';

/**
 * Animated SVG Score Ring — displays a circular progress indicator.
 * Score animates from 0 to target value on mount with neon glow accents.
 */
const ScoreRing = ({ score = 0, size = 120, strokeWidth = 8, showLabel = true }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  // Animate score on mount
  useEffect(() => {
    const duration = 1200;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * score));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  // New vivid gradient color stops based on score
  const getColor = (s) => {
    if (s >= 75) return '#34D399';   // Emerald
    if (s >= 50) return '#3B82F6';   // Azure blue
    if (s >= 25) return '#FBBF24';   // Solar orange
    return '#F87171';                // Red
  };

  const getGlowColor = (s) => {
    if (s >= 75) return 'rgba(52, 211, 153, 0.4)';
    if (s >= 50) return 'rgba(59, 130, 246, 0.4)';
    if (s >= 25) return 'rgba(251, 191, 36, 0.4)';
    return 'rgba(248, 113, 113, 0.4)';
  };

  const color = getColor(score);
  const glowColor = getGlowColor(score);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.3s ease',
            filter: `drop-shadow(0 0 8px ${glowColor})`,
          }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-mono font-bold"
            style={{ fontSize: size * 0.22, color }}
          >
            {animatedScore}%
          </span>
          <span className="mt-0.5" style={{ fontSize: '0.75rem', color: '#6B7280' }}>Match</span>
        </div>
      )}
    </div>
  );
};

export default ScoreRing;
