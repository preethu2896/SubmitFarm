import { readAccount, verifiedSession } from '@/lib/auth/account';
import { normalizeProductSlug, validateProductSlug } from '@/lib/products/canonical-url';
import { createServiceDatabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (data: unknown, status = 200): Response => Response.json(data, { status, headers });

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const rawSlug = url.searchParams.get('slug') ?? '';
  const requestedProductId = url.searchParams.get('productId') ?? '';

  const validation = validateProductSlug(rawSlug);
  const cleanSlug = validation.normalized || normalizeProductSlug(rawSlug);
  if (!validation.valid) {
    return reply({
      slug: cleanSlug,
      valid: false,
      available: false,
      reason: validation.reason,
      message: validation.message,
    });
  }

  let verifiedProfileId: string | null = null;
  if (requestedProductId) {
    const session = await verifiedSession();
    if (session) {
      const account = await readAccount(session);
      if (account.state === 'ready') {
        verifiedProfileId = account.profile.id;
      }
    }
  }

  try {
    const serviceDb = createServiceDatabase();
    const existing = await serviceDb
      .from('products')
      .select('id,maker_id')
      .eq('slug', validation.normalized)
      .limit(1)
      .maybeSingle();

    if (existing.error) {
      return reply({
        slug: validation.normalized,
        valid: true,
        available: null,
        reason: 'unavailable',
        message: 'Could not verify slug availability right now. Uniqueness is still enforced on submit.',
      });
    }

    if (!existing.data) {
      return reply({
        slug: validation.normalized,
        valid: true,
        available: true,
      });
    }

    const ownedSameProduct =
      Boolean(verifiedProfileId) &&
      Boolean(requestedProductId) &&
      existing.data.id === requestedProductId &&
      existing.data.maker_id === verifiedProfileId;

    return ownedSameProduct
      ? reply({ slug: validation.normalized, valid: true, available: true })
      : reply({
          slug: validation.normalized,
          valid: true,
          available: false,
          reason: 'taken',
          message: 'That page address is already taken. Choose another slug.',
        });
  } catch {
    return reply({
      slug: validation.normalized,
      valid: true,
      available: null,
      reason: 'unavailable',
      message: 'Availability check is offline; server uniqueness is enforced when you submit.',
    });
  }
}
