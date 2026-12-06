import { Component } from '@angular/core';
import { AdminShell } from '../components/admin-shell/admin-shell';
import { Agenda } from '../components/agenda/agenda';

@Component({
  imports: [AdminShell, Agenda],
  templateUrl: './studio-aurora-admin.html',
})
export class StudioAuroraAdmin {}
