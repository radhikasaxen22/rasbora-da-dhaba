/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: '#17120E',
        'charcoal-soft': '#241B14',
        'chocolate': '#2E1F16',
        cream: '#FBF3E4',
        'cream-deep': '#F2E4CB',
        saffron: '#F28C28',
        'saffron-deep': '#D96B16',
        'saffron-glow': '#FFB347',
        chilli: '#C8422B',
        'chilli-deep': '#9C2E1C',
        'dhaba-green': '#1F5C3C',
        'dhaba-green-light': '#2F7A50',
        turmeric: '#E6A817',
        cardamom: '#D9C3A3',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'dhaba-card': '0 20px 60px -20px rgba(23, 18, 14, 0.35)',
        'saffron-glow': '0 12px 40px -8px rgba(242, 140, 40, 0.55)',
        'warm-inset': 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        steam: {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.9)' },
          '35%': { opacity: '0.75' },
          '100%': { opacity: '0', transform: 'translateY(-42px) scale(1.3)' },
        },
        sizzle: {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '25%': { transform: 'translateY(-3px) scale(1.06)' },
          '50%': { transform: 'translateY(1px) scale(0.97)' },
          '75%': { transform: 'translateY(-2px) scale(1.04)' },
        },
        drop: {
          '0%': { opacity: '0', transform: 'translateY(-48px) scale(0.6) rotate(-18deg)' },
          '65%': { opacity: '1', transform: 'translateY(4px) scale(1.08) rotate(6deg)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1) rotate(0deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pop: {
          '0%': { transform: 'scale(0.82)', opacity: '0' },
          '70%': { transform: 'scale(1.06)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        rise: 'rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 5s ease-in-out infinite',
        steam: 'steam 2.8s ease-out infinite',
        sizzle: 'sizzle 0.45s ease-in-out infinite',
        drop: 'drop 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 2.2s linear infinite',
        pop: 'pop 0.28s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
