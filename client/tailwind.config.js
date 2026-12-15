/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        desk: '960px',
      },
      colors: {
        ink: {
          950: '#060907',
          900: '#0A0F0C',
          850: '#0D1310',
          800: '#111915',
          700: '#18231D',
          600: '#223028',
        },
        cream: {
          DEFAULT: '#F2EFE6',
          100: '#FBFAF5',
          200: '#E8E4D8',
          300: '#D3CDBD',
          400: '#A8A294',
        },
        lime: {
          200: '#EFFFBF',
          300: '#E1FF96',
          400: '#C9F26A',
          500: '#B4E84D',
          600: '#94C93A',
          700: '#6F9B27',
        },
        moss: {
          300: '#8FBC9C',
          400: '#5F8F6E',
          500: '#3F6B4F',
          600: '#2B5039',
          700: '#1D3A2A',
          800: '#142A1E',
          900: '#0D1F16',
        },
        coral: {
          300: '#FFB09D',
          400: '#FF8264',
          500: '#F96A4B',
          600: '#E2543B',
        },
        sand: {
          300: '#F7DFB4',
          400: '#EBC17E',
          500: '#D9A85B',
        },
        mist: {
          300: '#B9C4BE',
          400: '#8C998F',
          500: '#6B7871',
          600: '#4E5A54',
        },
      },
      fontFamily: {
        sans: ['"Inter Tight"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      boxShadow: {
        panel: '0 30px 80px -40px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        lime: '0 10px 30px -10px rgba(201, 242, 106, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
        'lime-soft': '0 20px 60px -25px rgba(201, 242, 106, 0.3)',
      },
      animation: {
        'fade-up': 'fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.5s ease-out both',
        float: 'float 7s ease-in-out infinite',
        marquee: 'marquee 32s linear infinite',
        pulseDot: 'pulseDot 2.2s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        spinSlow: 'spin 2.5s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 0 0 rgba(201, 242, 106, 0.45)' },
          '50%': { opacity: '0.7', boxShadow: '0 0 0 5px rgba(201, 242, 106, 0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
