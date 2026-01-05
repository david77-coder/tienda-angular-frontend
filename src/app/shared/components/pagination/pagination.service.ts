import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PaginationService {
  currentPage = signal<number>(1);
  totalPages = signal<number>(1);

}
