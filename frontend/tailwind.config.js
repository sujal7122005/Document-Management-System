/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        cobalt: {
          50: '#EEF3FF',
          100: '#DCE6FF',
          300: '#8FAEFC',
          400: '#6488F5',
          500: '#3B64E8',
          600: '#2A4BC9',
          700: '#213AA0',
          900: '#14215A',
        },
        ink: {
          50: '#F5F7FB',
          100: '#EEF0F5',
          200: '#E1E5EC',
          300: '#C8CFDB',
          400: '#9AA4B6',
          500: '#6B7689',
          600: '#4D576A',
          800: '#1E2638',
          900: '#121829',
          950: '#0B1020',
        },
        saffron: {
          100: '#FCF1D9',
          500: '#E5A024',
          700: '#9A6A0B',
        },
        success: {
          DEFAULT: '#12805C',
          bg: '#E4F5EE',
        },
        warning: {
          DEFAULT: '#B7791F',
          bg: '#FBF1DC',
        },
        danger: {
          DEFAULT: '#C0392B',
          bg: '#FCE9E6',
        },
        info: {
          DEFAULT: '#2B6CB0',
          bg: '#E6F0FA',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        input: '8px',
        button: '8px',
        card: '12px',
        modal: '16px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.06)',
        popover: '0 8px 24px -4px rgba(16, 24, 40, 0.12)',
        focus: '0 0 0 3px rgba(59, 100, 232, 0.28)',
      },
    },
  },
  plugins: [],
};
