import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import './index.css'
import App from './App.jsx'

// The site must not be shown inside another website's frame (clickjacking),
// above all the dashboard. If it is, open it in the whole window instead.
if (window.top !== window.self) {
  try { window.top.location.replace(window.location.href) } catch { document.documentElement.style.display = 'none' }
}

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Prerendered pages already contain the page, so React attaches to it (hydration).
// If the HTML was made for a different address (for example the host served the home
// page for an address that has no file), throw it away and draw the right page instead.
const here = '/' + decodeURIComponent(window.location.pathname).replace(/^\/+|\/+$/g, '')
const builtFor = root.dataset.path

if (root.hasChildNodes() && builtFor && builtFor.toLowerCase() === here.toLowerCase()) {
  hydrateRoot(root, app)
} else {
  root.textContent = ''
  createRoot(root).render(app)
}
