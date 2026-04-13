/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Deep navy and near-black tones
        navy: {
          950: '#0B0F1A',
          900: '#121826',
          800: '#161D2F',
          700: '#1A2238',
          600: '#1F2B45',
          500: '#253352',
        },
        // Vibrant accent purples
        violet: {
          500: '#7F56D9',
          400: '#9B7AE6',
          300: '#B692F6',
        },
        // Accent blues
        azure: {
          500: '#3B82F6',
          400: '#60A5FA',
        },
        // Accent pinks
        fuchsia: {
          500: '#EC4899',
          400: '#F472B6',
        },
        // Accent oranges
        solar: {
          500: '#F59E0B',
          400: '#FBBF24',
        },
      },
      fontFamily: {
        heading: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(127, 86, 217, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(127, 86, 217, 0.6)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      backgroundImage: {
        'gradient-purple': 'linear-gradient(135deg, #7F56D9, #B692F6)',
        'gradient-blue': 'linear-gradient(135deg, #3B82F6, #60A5FA)',
        'gradient-pink': 'linear-gradient(135deg, #EC4899, #F472B6)',
        'gradient-orange': 'linear-gradient(135deg, #F59E0B, #FBBF24)',
        'gradient-hero': 'linear-gradient(135deg, #7F56D9, #3B82F6, #EC4899)',
        'gradient-mesh': 'radial-gradient(at 40% 20%, #7F56D933 0px, transparent 50%), radial-gradient(at 80% 0%, #3B82F622 0px, transparent 50%), radial-gradient(at 0% 50%, #EC489922 0px, transparent 50%)',
      },
      boxShadow: {
        'neon-purple': '0 0 20px rgba(127, 86, 217, 0.35), 0 0 60px rgba(127, 86, 217, 0.15)',
        'neon-blue': '0 0 20px rgba(59, 130, 246, 0.35), 0 0 60px rgba(59, 130, 246, 0.15)',
        'neon-pink': '0 0 20px rgba(236, 72, 153, 0.35), 0 0 60px rgba(236, 72, 153, 0.15)',
        'neon-orange': '0 0 20px rgba(245, 158, 11, 0.35), 0 0 60px rgba(245, 158, 11, 0.15)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        'glass-hover': '0 12px 48px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
    },
  },
  plugins: [],
};
