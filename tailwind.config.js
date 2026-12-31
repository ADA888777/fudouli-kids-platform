/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Baloo Bhaijaan 2"', 'Tajawal', 'Segoe UI', 'Noto Kufi Arabic', 'Tahoma', 'Arial', 'system-ui', 'sans-serif'],
        display: ['"Baloo Bhaijaan 2"', 'Tajawal', 'Segoe UI', 'Noto Kufi Arabic', 'Tahoma', 'Arial', 'sans-serif'],
      },
      colors: {
        cream: '#FFF8EE',
        ink: '#2B2250',
        science: { light: '#E9E3FF', DEFAULT: '#6C4CF1', dark: '#3A2693' },
        life: { light: '#FFE6D5', DEFAULT: '#FF8A3D', dark: '#C2541A' },
        build: { light: '#D9F2FF', DEFAULT: '#1BA7E0', dark: '#0A5F85' },
        jobs: { light: '#DCF8E6', DEFAULT: '#1FB864', dark: '#0C713A' },
      },
      boxShadow: {
        pop: '0 6px 0 0 rgba(43,34,80,0.18)',
        'pop-sm': '0 4px 0 0 rgba(43,34,80,0.16)',
        card: '0 14px 34px -14px rgba(43,34,80,0.35)',
      },
      borderRadius: { blob: '2rem' },
      keyframes: {
        'pop-in': { '0%': { transform: 'scale(.86)', opacity: '0' }, '70%': { transform: 'scale(1.04)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        wiggle: { '0%,100%': { transform: 'rotate(-3deg)' }, '50%': { transform: 'rotate(3deg)' } },
        'slide-up': { from: { transform: 'translateY(16px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-7px)' }, '75%': { transform: 'translateX(7px)' } },
        confetti: { '0%': { transform: 'translateY(-10vh) rotate(0)', opacity: '1' }, '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: '0' } },
        'bar-grow': { from: { width: '0%' } },
      },
      animation: {
        'pop-in': 'pop-in .35s cubic-bezier(.2,.9,.3,1.4) both',
        float: 'float 4s ease-in-out infinite',
        wiggle: 'wiggle .5s ease-in-out 2',
        'slide-up': 'slide-up .35s ease-out both',
        shake: 'shake .4s ease-in-out',
      },
    },
  },
  plugins: [],
}
