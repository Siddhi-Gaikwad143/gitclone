/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // GitHub-inspired dark theme
        canvas: {
          default: '#0d1117',
          subtle: '#161b22',
          inset: '#010409',
        },
        border: {
          default: '#30363d',
          muted: '#21262d',
        },
        accent: {
          emphasis: '#1f6feb',
          fg: '#58a6ff',
          muted: 'rgba(56,139,253,0.15)',
        },
        fg: {
          default: '#e6edf3',
          muted: '#8b949e',
          subtle: '#484f58',
        },
        success: {
          emphasis: '#238636',
          fg: '#3fb950',
          muted: 'rgba(46,160,67,0.15)',
        },
        danger: {
          emphasis: '#da3633',
          fg: '#f85149',
          muted: 'rgba(248,81,73,0.15)',
        },
        attention: {
          emphasis: '#9e6a03',
          fg: '#d29922',
          muted: 'rgba(187,128,9,0.15)',
        },
      },
      fontFamily: {
        mono: ['SFMono-Regular', 'Consolas', 'Liberation Mono', 'Menlo', 'monospace'],
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
