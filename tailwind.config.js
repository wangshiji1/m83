/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1rem',
    },
    extend: {
      colors: {
        'cinema': {
          'bg': '#0D0D0D',
          'bg-secondary': '#1A1A2E',
          'bg-card': 'rgba(26, 26, 46, 0.8)',
          'gold': '#F5A623',
          'gold-light': '#FFC961',
          'text': '#F0F0F5',
          'text-secondary': '#9CA3AF',
          'success': '#27AE60',
          'error': '#C0392B',
          'info': '#2C3E50',
          'vip': '#9B59B6',
          'couple': '#E91E63',
        }
      },
      fontFamily: {
        'outfit': ['Outfit', 'system-ui', 'sans-serif'],
        'dm': ['DM Sans', 'system-ui', 'sans-serif'],
        'mono': ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'gold': '0 0 20px rgba(245, 166, 35, 0.3)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'hover': '0 8px 32px rgba(0, 0, 0, 0.6)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(245, 166, 35, 0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(245, 166, 35, 0.8)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      backgroundImage: {
        'cinema-gradient': 'linear-gradient(135deg, #0D0D0D 0%, #1A1A2E 50%, #16213E 100%)',
        'gold-gradient': 'linear-gradient(135deg, #F5A623 0%, #FFC961 100%)',
        'glass': 'linear-gradient(135deg, rgba(26, 26, 46, 0.9) 0%, rgba(13, 13, 13, 0.8) 100%)',
      },
    },
  },
  plugins: [],
};
