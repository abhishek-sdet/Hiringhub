/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#004ac6',
          container: '#2563eb',
          fixed: '#dbe1ff',
          dim: '#b4c5ff',
        },
        secondary: {
          DEFAULT: '#006c49',
          container: '#6cf8bb',
          fixed: '#6ffbbe',
        },
        surface: {
          DEFAULT: '#f8f9ff',
          bright: '#f8f9ff',
          dim: '#cbdbf5',
          container: {
            lowest: '#ffffff',
            low: '#eff4ff',
            DEFAULT: '#e5eeff',
            high: '#dce9ff',
            highest: '#d3e4fe',
          },
          variant: '#d3e4fe',
          tint: '#0053db',
        },
        on: {
          surface: {
            DEFAULT: '#0b1c30',
            variant: '#434655',
          },
          primary: {
            DEFAULT: '#ffffff',
            container: '#eeefff',
          },
        },
        outline: {
          DEFAULT: '#737686',
          variant: '#c3c6d7',
        },
        error: {
          DEFAULT: '#ba1a1a',
          container: '#ffdad6',
        }
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        space: ['"Space Grotesk"', 'sans-serif'],
      },
      borderRadius: {
        'stitch': '0.25rem', // ROUND_FOUR
      },
      boxShadow: {
        'ambient': '0 20px 40px rgba(11, 28, 48, 0.06)',
      }
    },
  },
  plugins: [],
}
