import { neon, type NeonQueryFunction } from '@neondatabase/serverless'

const rawUrl = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim()

function isValidPgUrl(value: string): boolean {
  if (!value) return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:'
  } catch {
    return false
  }
}

export const isDatabaseConfigured = isValidPgUrl(rawUrl)

if (!isDatabaseConfigured) {
  console.warn('DATABASE_URL or POSTGRES_URL is missing or not a valid PostgreSQL URL')
}

// Neon serverless SQL client (only initialized when URL is valid)
export const sql: NeonQueryFunction<false, false> = isDatabaseConfigured
  ? neon(rawUrl)
  : ((() => {
      throw new Error('Database connection is not configured.')
    }) as unknown as NeonQueryFunction<false, false>)
