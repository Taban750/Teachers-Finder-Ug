// Read-only directory statistics from the existing Supabase profile table.
const projectUrl = import.meta.env.VITE_SUPABASE_URL || 'https://bsfxsyuljkkwabkzxtvi.supabase.co';
const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

export async function getVerifiedEducatorCount(signal: AbortSignal): Promise<number | null> {
  if (!publicKey) return null;
  const url = new URL('/rest/v1/teacher_profiles', projectUrl);
  url.searchParams.set('select', 'user_id');
  url.searchParams.set('is_verified', 'eq.true');
  const response = await fetch(url, {
    method: 'HEAD',
    headers: { apikey: publicKey, Prefer: 'count=exact' },
    signal,
  });
  if (!response.ok) throw new Error('Directory statistics are unavailable.');
  const count = Number(response.headers.get('content-range')?.split('/')[1]);
  return Number.isFinite(count) ? count : null;
}
