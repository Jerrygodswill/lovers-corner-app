export const THEMES = [
  { id: 'rose', name: 'Rose', swatch: ['#b8345a', '#f0cf7a'] },
  { id: 'coral', name: 'Coral', swatch: ['#d13b25', '#f2c14e'] },
  { id: 'ocean', name: 'Ocean', swatch: ['#2f54eb', '#ffa45c'] },
  { id: 'midnight', name: 'Midnight', swatch: ['#14213d', '#f2b544'] },
  { id: 'violet', name: 'Violet', swatch: ['#6b4eff', '#2ed3a0'] },
]
export const MODES = [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]

const read = (k, d) => { try { return localStorage.getItem(k) || d } catch { return d } }

export const loadAppearance = () => {
  const theme = read('lc-theme', 'rose')
  const mode = read('lc-mode', 'system')
  return {
    theme: THEMES.some((t) => t.id === theme) ? theme : 'rose',
    mode: MODES.some((m) => m[0] === mode) ? mode : 'system',
  }
}

// Sets data-theme and data-mode on <html>; styles.css does the rest
export const applyAppearance = ({ theme, mode }) => {
  const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const root = document.documentElement
  root.dataset.theme = theme
  root.dataset.mode = dark ? 'dark' : 'light'
  root.style.colorScheme = dark ? 'dark' : 'light'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim())
  try { localStorage.setItem('lc-theme', theme); localStorage.setItem('lc-mode', mode) } catch { /* storage unavailable */ }
}
