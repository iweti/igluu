import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { ADMIN_COMPANY, adminPath } from '../../../auth/admin-company';

const statusLabels = {
  scheduled: 'Agendado',
  confirmed: 'Confirmado',
  in_progress: 'Em atendimento',
  completed: 'Concluído',
  canceled: 'Cancelado',
  no_show: 'Não compareceu',
};

interface Appointment {
  id: string;
  customerName: string;
  service: string;
  professional: string;
  time: string;
  status: keyof typeof statusLabels;
}

@Component({
  selector: 'igluu-agenda',
  host: { class: 'block min-w-0' },
  templateUrl: './agenda.html',
})
export class Agenda {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly company = inject(ADMIN_COMPANY);

  protected readonly statusLabels = statusLabels;
  protected readonly date = signal(
    new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date()),
  );

  protected readonly agenda = rxResource({
    params: () => this.date() || undefined,
    stream: ({ params }) =>
      this.http
        .get<Appointment[]>(
          `/v1/owner/businesses/${encodeURIComponent(this.company.slug)}/agenda`,
          {
            params: { date: params },
            transferCache: false,
            timeout: 8000,
          },
        )
        .pipe(tap({ error: (error: unknown) => this.checkAccess(error) })),
  });

  private checkAccess(error: unknown) {
    if (error instanceof HttpErrorResponse && [401, 403, 404].includes(error.status)) {
      void this.router.navigate([`${adminPath(this.company.slug)}/login`], {
        queryParams: error.status === 401 ? undefined : { aviso: 'acesso' },
        replaceUrl: true,
      });
    }
  }
}
