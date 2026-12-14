import type { APIContext } from 'astro';
import { getAppContext } from '@/server/context';
import type { AppSecrets, BlobStore, DataStore } from '@/server/storage/types';

export { getAppContext };

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders },
  });
}

export async function getDB(locals: APIContext['locals']): Promise<DataStore | null> {
  return (await getAppContext(locals)).db;
}

export async function getBucket(locals: APIContext['locals']): Promise<BlobStore | null> {
  return (await getAppContext(locals)).blob;
}

export async function getSecrets(locals: APIContext['locals']): Promise<AppSecrets> {
  return (await getAppContext(locals)).secrets;
}

export function parseSkillRow(row: Record<string, unknown>) {
  return {
    name: row.name,
    display_name: row.display_name,
    description: row.description,
    display_name_en: row.display_name_en || '',
    description_en: row.description_en || '',
    summary: row.summary,
    summary_en: row.summary_en || '',
    version: row.version,
    author: row.author,
    category: row.category,
    tags: safeParse(row.tags as string, []),
    featured: !!(row.featured as number),
    status: row.status,
    requires_env: safeParse(row.requires_env as string, []),
    requires_bins: safeParse(row.requires_bins as string, []),
    platforms: safeParse(row.platforms as string, ['darwin', 'linux', 'windows']),
    homepage: row.homepage,
    source_type: row.source_type,
    source_provider: row.source_provider,
    source_url: row.source_url,
    has_mirror: !!(row.r2_key),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function safeParse(s: string, fallback: unknown) {
  try { return JSON.parse(s); } catch { return fallback; }
}

const GITHUB_SPEC_RE = /^[a-zA-Z0-9_\-]+\/[a-zA-Z0-9_.\-]+$/;

export function isValidGitHubSpec(spec: string | null | undefined): boolean {
  return typeof spec === 'string' && GITHUB_SPEC_RE.test(spec);
}

const SAFE_NAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9_\-]{0,63}$/;

export function isValidSkillName(name: string | undefined): boolean {
  return typeof name === 'string' && SAFE_NAME_RE.test(name);
}

export function errorResponse(logLabel: string, err: unknown, status = 500) {
  console.error(logLabel, err);
  return json({ error: 'Internal Server Error' }, status);
}
