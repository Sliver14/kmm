import { neon, type NeonQueryFunction } from '@neondatabase/serverless'

function getCleanDbUrl(): string {
  const raw = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim()
  return raw.replace(/^["']|["']$/g, '')
}

function isValidPgUrl(value: string): boolean {
  if (!value) return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:'
  } catch {
    return false
  }
}

export function checkDatabaseConfigured(): boolean {
  return isValidPgUrl(getCleanDbUrl())
}

export const isDatabaseConfigured = checkDatabaseConfigured()

let cachedUrl = ''
let cachedClient: NeonQueryFunction<false, false> | null = null

export function getSql(): NeonQueryFunction<false, false> {
  const url = getCleanDbUrl()
  if (!isValidPgUrl(url)) {
    throw new Error('Database connection is not configured.')
  }
  if (!cachedClient || cachedUrl !== url) {
    cachedUrl = url
    cachedClient = neon(url)
  }
  return cachedClient
}

// Backward-compatible tagged template export that resolves at call time
export const sql: NeonQueryFunction<false, false> = ((
  strings: TemplateStringsArray,
  ...values: any[]
) => {
  return getSql()(strings, ...values)
}) as unknown as NeonQueryFunction<false, false>
