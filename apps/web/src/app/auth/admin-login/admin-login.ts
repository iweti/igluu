import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom, map } from 'rxjs';
import { ADMIN_COMPANY, adminPath } from '../admin-company';
import { Session } from '../session';

const notices: Record<string, string> = {
  acesso: 'Entre com uma conta autorizada a administrar esta empresa.',
  conexao: 'Não foi possível consultar sua sessão. Tente novamente.',
};

@Component({
  imports: [RouterLink],
  templateUrl: './admin-login.html',
})
export class AdminLogin {
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  protected readonly company = inject(ADMIN_COMPANY);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(
      map((params) => {
        const notice = params.get('aviso');
        return notice && Object.hasOwn(notices, notice) ? notices[notice] : '';
      }),
    ),
  );

  protected async submit(event: SubmitEvent, email: string, password: string) {
    event.preventDefault();
    if (this.busy()) return;
    this.error.set('');
    this.busy.set(true);
    try {
      await firstValueFrom(this.session.signIn(email.trim(), password));
      await this.router.navigateByUrl(adminPath(this.company.slug), { replaceUrl: true });
    } catch (error) {
      this.error.set(loginMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}

function loginMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 401) return 'E-mail ou senha inválidos.';
    if (error.status === 429) return 'Aguarde um instante antes de tentar novamente.';
  }
  return 'Não foi possível entrar. Tente novamente.';
}
