import { forwardToGo } from '@/lib/go-api';

export async function GET(
  request: Request,
  context: RouteContext<'/v1/owner/businesses/[slug]/agenda'>,
) {
  const { slug } = await context.params;
  const { search } = new URL(request.url);
  return forwardToGo(request, `/v1/owner/businesses/${encodeURIComponent(slug)}/agenda${search}`);
}
