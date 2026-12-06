import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class Session {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/v1/session';

  signIn(email: string, password: string) {
    return this.http.post(this.endpoint, { email, password }, { timeout: 8000 });
  }

  signOut() {
    return this.http.delete(this.endpoint, { timeout: 8000 });
  }

  canManage(slug: string) {
    return this.http
      .get<readonly { slug: string }[]>(this.endpoint, { transferCache: false, timeout: 8000 })
      .pipe(map((companies) => companies.some((company) => company.slug === slug)));
  }
}
