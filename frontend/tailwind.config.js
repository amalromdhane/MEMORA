/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        museum: {
          canvas: '#F5EFE4',
          ivory: '#FAF7F0',
          parchment: '#EFE6D5',
          surface: '#FFFDF8',
          border: '#D8CBB4',
          gold: '#9E7334',
          goldDark: '#7C5824',
          goldLight: '#F4EBD9',
          patina: '#2E5A50',
          patinaLight: '#E4EFEA',
          terracotta: '#8E3E2E',
          terracottaLight: '#F6E5E1',
          archive: '#2B466B',
          archiveLight: '#E8EEF5',
          espresso: '#2B2118',
          umber: '#615244',
          /* Compatibility aliases kept for existing components */
          teal: '#2E5A50',
          tealLight: '#E4EFEA',
          cobalt: '#2B466B',
          cobaltLight: '#E8EEF5',
          amber: '#9E7334',
          amberLight: '#F4EBD9',
          coral: '#8E3E2E',
          coralLight: '#F6E5E1',
          ink: '#2B2118',
          muted: '#615244',
        },
      },
      boxShadow: {
        gallery: '0 12px 32px -12px rgba(43, 33, 24, 0.12), 0 4px 12px -4px rgba(43, 33, 24, 0.06)',
        plaque: '0 4px 16px -2px rgba(158, 115, 52, 0.14)',
        glowTeal: '0 10px 26px -8px rgba(46, 90, 80, 0.25)',
      },
    },
  },
  plugins: [],
}
