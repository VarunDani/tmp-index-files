/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
      extend: {
        colors: {
          bg: {
            light: '#f7f7fb',
            dark: '#0b0c10'
          },
          card: {
            light: '#ffffff',
            dark: '#121318'
          },
          ink: {
            light: '#0e0f12',
            dark: '#e9edf1'
          }
        },
        boxShadow: {
          soft: '0 6px 24px rgba(0,0,0,0.08)'
        },
        borderRadius: {
          '2xl': '1rem'
        }
      }
    },
    plugins: []
  }