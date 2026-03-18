/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        display: ['Clash Display', 'Sora', 'sans-serif'],
      },
      colors: {
        bg: '#0f172a',
        surface: '#1e293b',
        border: '#334155',
        muted: '#64748b',
        red: {
          DEFAULT: '#ef4444',
          dim: '#991b1b',
          glow: 'rgba(239,68,68,0.3)',
        },
        blue: {
          DEFAULT: '#3b82f6',
          dim: '#1e40af',
          glow: 'rgba(59,130,246,0.3)',
        },
        green: {
          DEFAULT: '#22c55e',
          dim: '#15803d',
          glow: 'rgba(34,197,94,0.3)',
        },
        yellow: {
          DEFAULT: '#eab308',
          dim: '#92400e',
          glow: 'rgba(234,179,8,0.3)',
        },
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fadeIn 0.3s ease-out',
        'bounce-dice': 'bounceDice 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97)',
        'token-move': 'tokenMove 0.3s ease-out',
        'shimmer': 'shimmer 2s infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: 1, boxShadow: '0 0 20px var(--glow-color)' },
          '50%': { opacity: 0.7, boxShadow: '0 0 40px var(--glow-color)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(24px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        bounceDice: {
          '0%, 100%': { transform: 'rotate(0deg) scale(1)' },
          '25%': { transform: 'rotate(-15deg) scale(1.1)' },
          '75%': { transform: 'rotate(15deg) scale(1.1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
