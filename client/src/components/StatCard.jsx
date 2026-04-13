import { motion } from 'framer-motion';

/**
 * Stat Card component — displays a metric value with icon, label, and animated count.
 * Uses vibrant gradient accent colors with neon glow effects.
 */
const StatCard = ({ title, value, icon: Icon, color = 'purple', trend }) => {
  const colorMap = {
    purple: {
      bg: 'rgba(127, 86, 217, 0.1)',
      text: '#B692F6',
      border: 'rgba(127, 86, 217, 0.2)',
      glow: '0 0 20px rgba(127, 86, 217, 0.12)',
      gradient: 'linear-gradient(135deg, #7F56D9, #B692F6)',
      statBorder: 'stat-card-purple',
    },
    blue: {
      bg: 'rgba(59, 130, 246, 0.1)',
      text: '#60A5FA',
      border: 'rgba(59, 130, 246, 0.2)',
      glow: '0 0 20px rgba(59, 130, 246, 0.12)',
      gradient: 'linear-gradient(135deg, #3B82F6, #60A5FA)',
      statBorder: 'stat-card-blue',
    },
    pink: {
      bg: 'rgba(236, 72, 153, 0.1)',
      text: '#F472B6',
      border: 'rgba(236, 72, 153, 0.2)',
      glow: '0 0 20px rgba(236, 72, 153, 0.12)',
      gradient: 'linear-gradient(135deg, #EC4899, #F472B6)',
      statBorder: 'stat-card-pink',
    },
    orange: {
      bg: 'rgba(245, 158, 11, 0.1)',
      text: '#FBBF24',
      border: 'rgba(245, 158, 11, 0.2)',
      glow: '0 0 20px rgba(245, 158, 11, 0.12)',
      gradient: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
      statBorder: 'stat-card-orange',
    },
    emerald: {
      bg: 'rgba(16, 185, 129, 0.1)',
      text: '#34D399',
      border: 'rgba(16, 185, 129, 0.2)',
      glow: '0 0 20px rgba(16, 185, 129, 0.12)',
      gradient: 'linear-gradient(135deg, #10B981, #34D399)',
      statBorder: '',
    },
    red: {
      bg: 'rgba(239, 68, 68, 0.1)',
      text: '#F87171',
      border: 'rgba(239, 68, 68, 0.2)',
      glow: '0 0 20px rgba(239, 68, 68, 0.12)',
      gradient: 'linear-gradient(135deg, #EF4444, #F87171)',
      statBorder: '',
    },
    // Backwards-compat aliases
    indigo: {
      bg: 'rgba(127, 86, 217, 0.1)',
      text: '#B692F6',
      border: 'rgba(127, 86, 217, 0.2)',
      glow: '0 0 20px rgba(127, 86, 217, 0.12)',
      gradient: 'linear-gradient(135deg, #7F56D9, #B692F6)',
      statBorder: 'stat-card-purple',
    },
    cyan: {
      bg: 'rgba(59, 130, 246, 0.1)',
      text: '#60A5FA',
      border: 'rgba(59, 130, 246, 0.2)',
      glow: '0 0 20px rgba(59, 130, 246, 0.12)',
      gradient: 'linear-gradient(135deg, #3B82F6, #60A5FA)',
      statBorder: 'stat-card-blue',
    },
    amber: {
      bg: 'rgba(245, 158, 11, 0.1)',
      text: '#FBBF24',
      border: 'rgba(245, 158, 11, 0.2)',
      glow: '0 0 20px rgba(245, 158, 11, 0.12)',
      gradient: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
      statBorder: 'stat-card-orange',
    },
  };

  const c = colorMap[color] || colorMap.purple;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`glass-card-hover p-6 ${c.statBorder}`}
      style={{ boxShadow: c.glow }}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium" style={{ color: '#A1A1AA' }}>{title}</p>
          <p className="text-3xl font-heading font-bold text-white">{value}</p>
          {trend && (
            <p className="text-xs font-medium" style={{ color: c.text }}>{trend}</p>
          )}
        </div>
        <div
          className="p-3 rounded-xl border"
          style={{
            background: c.bg,
            borderColor: c.border,
          }}
        >
          {Icon && <Icon className="w-6 h-6" style={{ color: c.text }} />}
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
