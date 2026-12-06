import { Component, input } from '@angular/core';

@Component({
  selector: 'igluu-opening-hours',
  host: { class: 'block' },
  templateUrl: './opening-hours.html',
})
export class OpeningHours {
  readonly days = input.required<string>();
  readonly hours = input.required<string>();
}
