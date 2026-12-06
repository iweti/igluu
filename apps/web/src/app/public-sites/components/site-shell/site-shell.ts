import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'igluu-site-shell',
  imports: [RouterLink],
  host: { class: 'bg-site-bg text-site-text block min-h-screen' },
  templateUrl: './site-shell.html',
})
export class SiteShell {
  readonly slug = input.required<string>();
  readonly name = input.required<string>();
  readonly location = input.required<string>();
}
