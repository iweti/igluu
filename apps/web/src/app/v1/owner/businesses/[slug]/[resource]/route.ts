import { forwardToGo } from '@/lib/go-api';

async function forward(
  request: Request,
  context: RouteContext<'/v1/owner/businesses/[slug]/[resource]'>,
) {
  const { slug, resource } = await context.params;
  const allowed =
    resource === 'staff' ||
    (['appointments', 'schedule'].includes(resource) && request.method === 'POST') ||
    (resource === 'slots' && request.method === 'GET');
  if (!allowed) return new Response(null, { status: 404 });
  const { search } = new URL(request.url);
  return forwardToGo(
    request,
    `/v1/owner/businesses/${encodeURIComponent(slug)}/${resource}${search}`,
  );
}

export const GET = forward;
export const POST = forward;
