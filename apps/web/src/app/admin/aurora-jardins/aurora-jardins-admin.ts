import { Component } from '@angular/core';
import { AdminShell } from '../components/admin-shell/admin-shell';
import { Agenda } from '../components/agenda/agenda';

@Component({
  imports: [AdminShell, Agenda],
  templateUrl: './aurora-jardins-admin.html',
})
export class AuroraJardinsAdmin {}
