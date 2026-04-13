/**
 * Skill Tag component — color-coded chip for matched/missing skills.
 * Neon-accented badges with subtle glow on hover.
 */
const SkillTag = ({ skill, variant = 'default' }) => {
  const variantStyles = {
    matched: {
      bg: 'rgba(16, 185, 129, 0.1)',
      color: '#34D399',
      border: 'rgba(16, 185, 129, 0.25)',
      dotColor: '#34D399',
    },
    missing: {
      bg: 'rgba(239, 68, 68, 0.1)',
      color: '#F87171',
      border: 'rgba(239, 68, 68, 0.25)',
      dotColor: '#F87171',
    },
    default: {
      bg: 'rgba(127, 86, 217, 0.1)',
      color: '#B692F6',
      border: 'rgba(127, 86, 217, 0.2)',
      dotColor: '#B692F6',
    },
  };

  const s = variantStyles[variant] || variantStyles.default;

  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border
        transition-all duration-200 hover:scale-105"
      style={{
        background: s.bg,
        color: s.color,
        borderColor: s.border,
      }}
    >
      {variant === 'matched' && (
        <span className="w-1.5 h-1.5 rounded-full mr-1.5" style={{ background: s.dotColor }} />
      )}
      {variant === 'missing' && (
        <span className="w-1.5 h-1.5 rounded-full mr-1.5" style={{ background: s.dotColor }} />
      )}
      {skill}
    </span>
  );
};

export default SkillTag;
