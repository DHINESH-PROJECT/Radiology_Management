import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// declare module 'bcryptjs';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'

export interface AuthTokenPayload {
  userId: string
  email: string
  role: string
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export function signAuthToken(payload: AuthTokenPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyAuthToken(token: string) {
  return jwt.verify(token, JWT_SECRET) as AuthTokenPayload
}
