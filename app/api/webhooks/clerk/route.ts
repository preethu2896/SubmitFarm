import { verifyWebhook } from '@clerk/nextjs/webhooks';
import { NextRequest } from 'next/server';
import { createServiceDatabase } from '@/lib/supabase/server';
import { boundedBody, BodyTooLarge } from '@/lib/auth/request-body';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(request: Request): Promise<Response> {
  const options = { headers: { 'Cache-Control': 'no-store' } };
  const secret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;
  if (!secret) return Response.json({ error: 'WEBHOOK_NOT_CONFIGURED' }, { ...options, status: 503 });
  let event: Awaited<ReturnType<typeof verifyWebhook>>;
  try {
    const body = await boundedBody(request, 65_536);
    event = await verifyWebhook(new NextRequest(request.url, { method: 'POST', headers: request.headers, body }), { signingSecret: secret });
  } catch (error) { return Response.json({ error: error instanceof BodyTooLarge ? 'REQUEST_TOO_LARGE' : 'INVALID_SIGNATURE' }, { ...options, status: error instanceof BodyTooLarge ? 413 : 400 }); }
  if (event.type !== 'user.deleted') return Response.json({ received: true, ignored: true }, options);
  const subject = event.data.id;
  const eventId = request.headers.get('svix-id');
  if (!subject || !eventId) return Response.json({ error: 'INVALID_EVENT' }, { ...options, status: 400 });
  try {
    const result = await createServiceDatabase().rpc('disable_clerk_identity', { clerk_subject: subject, event_id: eventId });
    if (result.error) return Response.json({ error: 'EVENT_NOT_APPLIED' }, { ...options, status: 503 });
    return Response.json({ received: true }, options);
  } catch { return Response.json({ error: 'EVENT_NOT_APPLIED' }, { ...options, status: 503 }); }
}
