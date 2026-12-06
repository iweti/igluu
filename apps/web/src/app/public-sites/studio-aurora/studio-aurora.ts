import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OpeningHours } from '../components/opening-hours/opening-hours';
import { ServiceList } from '../components/service-list/service-list';
import { SiteShell } from '../components/site-shell/site-shell';

@Component({
  imports: [OpeningHours, RouterLink, ServiceList, SiteShell],
  templateUrl: './studio-aurora.html',
})
export class StudioAurora {
  protected readonly services = [
    'Corte de cabelo',
    'Barba & cuidado',
    'Corte + barba',
    'Design de sobrancelhas',
  ];
}
