import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#00478d',
        'primary-container': '#005eb8',
        'primary-fixed': '#d6e3ff',
        'primary-fixed-dim': '#a9c7ff',
        'on-primary': '#ffffff',
        'on-primary-container': '#c8daff',
        'on-primary-fixed': '#001b3d',
        'on-primary-fixed-variant': '#00468c',
        'inverse-primary': '#a9c7ff',

        secondary: '#566068',
        'secondary-container': '#dae4ee',
        'secondary-fixed': '#dae4ee',
        'secondary-fixed-dim': '#bec8d1',
        'on-secondary': '#ffffff',
        'on-secondary-container': '#5c666e',
        'on-secondary-fixed': '#131d24',
        'on-secondary-fixed-variant': '#3e4850',

        tertiary: '#00523d',
        'tertiary-container': '#006d51',
        'tertiary-fixed': '#92f6ce',
        'tertiary-fixed-dim': '#76d9b3',
        'on-tertiary': '#ffffff',
        'on-tertiary-container': '#8aedc6',
        'on-tertiary-fixed': '#002116',
        'on-tertiary-fixed-variant': '#00513c',

        error: '#ba1a1a',
        'error-container': '#ffdad6',
        'on-error': '#ffffff',
        'on-error-container': '#93000a',

        surface: '#f7f9fb',
        'surface-dim': '#d8dadc',
        'surface-bright': '#f7f9fb',
        'surface-variant': '#e0e3e5',
        'surface-tint': '#005db6',
        'surface-container': '#eceef0',
        'surface-container-low': '#f2f4f6',
        'surface-container-lowest': '#ffffff',
        'surface-container-high': '#e6e8ea',
        'surface-container-highest': '#e0e3e5',
        'on-surface': '#191c1e',
        'on-surface-variant': '#424752',
        'inverse-surface': '#2d3133',
        'inverse-on-surface': '#eff1f3',

        background: '#f7f9fb',
        'on-background': '#191c1e',

        outline: '#727783',
        'outline-variant': '#c2c6d4',
      },
      fontFamily: {
        headline: ['var(--font-manrope)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        label: ['var(--font-inter)', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '1rem',
        sm: '0.5rem',
        lg: '2rem',
        xl: '3rem',
        full: '9999px',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.5' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        'mic-glow': {
          from: { filter: 'drop-shadow(0 0 10px rgba(0,102,102,0.2))', transform: 'scale(1)' },
          to: { filter: 'drop-shadow(0 0 25px rgba(0,102,102,0.5))', transform: 'scale(1.05)' },
        },
        ripple: {
          '0%': { transform: 'scale(1)', opacity: '0.4' },
          '100%': { transform: 'scale(2.5)', opacity: '0' },
        },
        'bounce-dot': {
          '0%, 80%, 100%': { transform: 'translateY(0)' },
          '40%': { transform: 'translateY(-6px)' },
        },
        'pulse-soft': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.9' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'mic-glow': 'mic-glow 1.5s ease-in-out infinite alternate',
        ripple: 'ripple 3s cubic-bezier(0, 0.2, 0.8, 1) infinite',
        'bounce-dot': 'bounce-dot 1.4s infinite ease-in-out both',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
