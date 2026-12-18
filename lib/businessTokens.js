import crypto from 'crypto'

// Server-only. Kept apart from lib/business.js so the browser bundle never pulls in crypto.

export function generateEditToken() {
  return crypto.randomBytes(32).toString('base64url')
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex')
}
