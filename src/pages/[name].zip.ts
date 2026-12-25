import type { APIRoute } from 'astro';
import { getBucket, getDB, isValidSkillName } from './api/_utils';

// GET /<skill>.zip: a plain link to the package the hub stores, for people who install by URL.
export const GET: APIRoute = async ({ params, locals, request }) => {
  const notFound = () => new Response('Not found', { status: 404 });
  const { name } = params;
  if (!isValidSkillName(name)) return notFound();

  const db = await getDB(locals);
  const bucket = await getBucket(locals);
  if (!db || !bucket) return new Response('Storage not available', { status: 500 });

  const skill = await db
    .prepare('SELECT r2_key FROM skills WHERE name = ? AND status = ?')
    .bind(name, 'published')
    .first<{ r2_key: string | null }>();
  const object = skill?.r2_key ? await bucket.get(skill.r2_key) : null;
  if (!object) return notFound();

  const head = request.method === 'HEAD';
  if (!head) {
    await db.prepare('UPDATE skills SET downloads = downloads + 1 WHERE name = ?').bind(name).run();
  }
  return new Response(head ? null : object.body, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${name}.zip"`,
      'Cache-Control': 'no-cache',
    },
  });
};

export const HEAD = GET;
