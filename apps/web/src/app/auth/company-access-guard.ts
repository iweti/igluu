import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ADMIN_COMPANY, adminPath } from './admin-company';
import { Session } from './session';

export const companyAccessGuard: CanActivateFn = () => {
  const { slug } = inject(ADMIN_COMPANY);
  const router = inject(Router);
  const toLogin = (notice?: 'acesso' | 'conexao') =>
    router.createUrlTree([`${adminPath(slug)}/login`], {
      queryParams: notice ? { aviso: notice } : undefined,
    });

  return inject(Session)
    .canManage(slug)
    .pipe(
      map((allowed) => allowed || toLogin('acesso')),
      catchError((error: unknown) =>
        of(
          toLogin(
            error instanceof HttpErrorResponse && error.status === 401 ? undefined : 'conexao',
          ),
        ),
      ),
    );
};
