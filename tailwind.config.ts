import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/ui/**/*.{js,ts,jsx,tsx,mdx}',
    './src/music/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  safelist: [
    // Ensure gradient colors are always included
    'bg-green-700', 'bg-green-500', 'bg-green-400', 'bg-green-300',
    'bg-blue-700', 'bg-blue-500', 'bg-blue-400', 'bg-blue-300',
    'bg-purple-700', 'bg-purple-500', 'bg-purple-400', 'bg-purple-300',
    'bg-red-700', 'bg-red-500', 'bg-red-400', 'bg-red-300',
    'bg-orange-700', 'bg-orange-500', 'bg-orange-400', 'bg-orange-300',
    'bg-yellow-700', 'bg-yellow-500', 'bg-yellow-400', 'bg-yellow-300',
    'bg-pink-700', 'bg-pink-500', 'bg-pink-400', 'bg-pink-300',
    'border-green-800', 'border-blue-800', 'border-purple-800',
    'border-red-800', 'border-orange-800', 'border-yellow-800', 'border-pink-800',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
export default config

