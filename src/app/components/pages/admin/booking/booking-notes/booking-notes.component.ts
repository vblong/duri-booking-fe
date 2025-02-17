import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-booking-notes',
  imports: [],
  templateUrl: './booking-notes.component.html',
  styleUrl: './booking-notes.component.scss',
})
export class BookingNotesComponent {
  dialogData = inject(MAT_DIALOG_DATA);
}
