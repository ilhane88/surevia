import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        danger: {
          50: '#fff1f2',
          100: '#ffe4e6',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#f59e0b',
          600: '#d97706',
        },
        safe: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      animation: {
        'fade-in':        'fadeIn 0.5s ease-out forwards',
        'slide-up':       'slideUp 0.4s ease-out forwards',
        'pulse-slow':     'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow':           'glow 2.5s ease-in-out infinite alternate',
        'float':          'float 4s ease-in-out infinite',
        'word-reveal':    'wordReveal 0.42s cubic-bezier(0.16, 1, 0.3, 1) both',
        'bounce-in-up':   'bounceInUp 0.5s cubic-bezier(0.34, 1.4, 0.64, 1) both',
        'slide-in-right': 'slideInRight 0.32s ease-out both',
        'slide-in-left':  'slideInLeft 0.28s ease-out both',
        'shake':          'shake 0.42s ease-out both',
        'shimmer':        'shimmer 1.4s linear infinite',
        'pulse-glow':     'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glow: {
          '0%':   { boxShadow: '0 0 20px rgba(59,130,246,0.15)' },
          '100%': { boxShadow: '0 0 50px rgba(59,130,246,0.40)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        wordReveal: {
          'from': { opacity: '0', transform: 'translateY(22px)' },
          'to':   { opacity: '1', transform: 'translateY(0)' },
        },
        bounceInUp: {
          '0%':   { opacity: '0', transform: 'scale(0.95) translateY(14px)' },
          '60%':  { opacity: '1', transform: 'scale(1.02) translateY(-4px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        slideInRight: {
          'from': { opacity: '0', transform: 'translateX(18px)' },
          'to':   { opacity: '1', transform: 'translateX(0)' },
        },
        slideInLeft: {
          'from': { opacity: '0', transform: 'translateX(-20px)' },
          'to':   { opacity: '1', transform: 'translateX(0)' },
        },
        shake: {
          '0%, 100%':                    { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%':     { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%':          { transform: 'translateX(5px)' },
        },
        shimmer: {
          '0%':   { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(239,68,68,0.3)' },
          '50%':      { boxShadow: '0 0 20px rgba(239,68,68,0.65)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
