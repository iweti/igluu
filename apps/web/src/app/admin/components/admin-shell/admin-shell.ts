import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ADMIN_COMPANY, adminPath } from '../../../auth/admin-company';
import { Session } from '../../../auth/session';

@Component({
  selector: 'igluu-admin-shell',
  imports: [RouterLink],
  templateUrl: './admin-shell.html',
})
export class AdminShell {
  private readonly router = inject(Router);
  private readonly session = inject(Session);
  protected readonly company = inject(ADMIN_COMPANY);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected async signOut() {
    if (this.busy()) return;
    this.error.set('');
    this.busy.set(true);
    try {
      await firstValueFrom(this.session.signOut());
      await this.router.navigateByUrl(`${adminPath(this.company.slug)}/login`, {
        replaceUrl: true,
      });
    } catch {
      this.error.set('Não foi possível sair. Tente novamente.');
    } finally {
      this.busy.set(false);
    }
  }
}
