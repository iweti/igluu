import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OpeningHours } from '../components/opening-hours';
import { ServiceList } from '../components/service-list';
import { SiteShell } from '../components/site-shell';

@Component({
  imports: [OpeningHours, RouterLink, ServiceList, SiteShell],
  templateUrl: './aurora-jardins.html',
})
export class AuroraJardins {
  protected readonly services = ['Corte & finalização', 'Limpeza de pele'];
}
