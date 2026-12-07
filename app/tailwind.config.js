/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0a0a12', 2: '#101019', 3: '#161625', 4: '#1d1d30' },
        line: 'rgba(255,255,255,0.08)',
        pri: { DEFAULT: '#6366f1', dim: '#818cf8', deep: '#4f46e5' },
        cyan2: '#22d3ee',
        ok: '#34d399',
        warn: '#fbbf24',
        bad: '#f87171',
        mut: '#8b90a5',
        faint: '#5b5f73',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SF Mono', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(99,102,241,0.45)',
        card: '0 8px 30px rgba(0,0,0,0.35)',
      },
      animation: {
        'fade-up': 'fadeUp .5s ease both',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
        shimmer: 'shimmer 8s linear infinite',
        'flow-right': 'flowRight 1.4s linear infinite',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(10px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        pulseDot: { '0%,100%': { boxShadow: '0 0 0 0 rgba(52,211,153,0.5)' }, '50%': { boxShadow: '0 0 0 5px rgba(52,211,153,0)' } },
        shimmer: { '0%': { backgroundPosition: '0% 50%' }, '100%': { backgroundPosition: '200% 50%' } },
        flowRight: { '0%': { strokeDashoffset: '24' }, '100%': { strokeDashoffset: '0' } },
      },
    },
  },
  plugins: [],
}
