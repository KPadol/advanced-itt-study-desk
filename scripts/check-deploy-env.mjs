const required = [
  'VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID',
]

const missing = required.filter(key => !process.env[key]?.trim())
if (missing.length === required.length) {
  console.log('Firebase credentials are absent. Netlify will build the guest-mode site.')
} else if (missing.length) {
  console.error(`Add the Firebase web app variables to this Netlify deploy context: ${missing.join(', ')}`)
  process.exitCode = 1
}
