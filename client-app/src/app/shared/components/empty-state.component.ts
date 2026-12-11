import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <mat-card>
      <mat-card-content>{{ message() }}</mat-card-content>
    </mat-card>
  `
})
export class EmptyStateComponent {
  readonly message = input('No records found.');
}
