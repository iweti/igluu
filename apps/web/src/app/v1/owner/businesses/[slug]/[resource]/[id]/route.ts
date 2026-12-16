import { forwardToGo } from '@/lib/go-api';

export async function PATCH(
  request: Request,
  context: RouteContext<'/v1/owner/businesses/[slug]/[resource]/[id]'>,
) {
  const { slug, resource, id } = await context.params;
  if (resource !== 'appointments') return new Response(null, { status: 404 });
  return forwardToGo(
    request,
    `/v1/owner/businesses/${encodeURIComponent(slug)}/appointments/${encodeURIComponent(id)}`,
  );
}
