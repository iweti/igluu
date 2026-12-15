import { forwardToGo } from '@/lib/go-api';

function session(request: Request) {
  return forwardToGo(request, '/v1/session');
}

export { session as GET, session as POST, session as DELETE };
