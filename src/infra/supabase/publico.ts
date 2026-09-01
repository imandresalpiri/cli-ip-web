import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/shared/tipos/web'

export const supabasePublico = createClient<Database>(
  process.env['NEXT_PUBLIC_SUPABASE_URL']!,
  process.env['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']!,
  { db: { schema: 'web' }, auth: { persistSession: false } },
)
