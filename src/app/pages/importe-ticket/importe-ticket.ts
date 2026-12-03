import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-importe-ticket',
  styleUrl: './importe-ticket.scss',
  templateUrl: './importe-ticket.html',
})
export class ImporteTicket {
  readonly importe = input.required<number>();
}
