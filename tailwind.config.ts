import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mint: '#a8f0d1',
        sunset: '#ffb770'
      },
      boxShadow: {
        glass: '0 24px 100px rgba(15, 23, 42, 0.12)'
      }
    }
  },
  plugins: []
}

export default config
