import { Component, input } from '@angular/core';

@Component({
  selector: 'igluu-service-list',
  host: { class: 'block' },
  templateUrl: './service-list.html',
})
export class ServiceList {
  readonly heading = input('Serviços');
  readonly services = input.required<readonly string[]>();
}
