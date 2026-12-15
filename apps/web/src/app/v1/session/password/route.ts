import { forwardToGo } from '@/lib/go-api';

export async function POST(request: Request) {
  return forwardToGo(request, '/v1/session/password');
}
