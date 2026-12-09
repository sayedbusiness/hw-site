export const LOGO_URL =
  'https://assets-2-prod.whop.com/public/uploads/2026-12-09/2b475ac7-6390-44a7-be8b-3dcdac3f0412/image.webp'

/** Shared with src/source.html, which inlines the same script; both must use this key. */
export const THEME_KEY = 'qf-theme'

export type Theme = 'light' | 'dark'

/** Runs in <head> before first paint so the saved or OS theme applies without a flash. */
export const THEME_SCRIPT = `(function(){var r=document.documentElement,t;r.classList.add('js');try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';r.dataset.theme=t})()`
