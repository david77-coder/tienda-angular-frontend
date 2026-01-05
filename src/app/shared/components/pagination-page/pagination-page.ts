import { Component, inject, signal, OnInit, Input } from '@angular/core';
import { ProductsService } from '@products/services/products.service';
import { tap } from 'rxjs';
import { Pagination } from 'swiper/modules';
import { PaginationService } from '../pagination/pagination.service';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination-page.html',
})
export class PaginationComponent implements OnInit {

  @Input() pages = 0;
  @Input() currentPage = 1;

  paginationService = inject(PaginationService);
  private productsService = inject(ProductsService);

  ngOnInit() {
    this.productsService.getProducts({}).pipe(
      tap(resp => {
        const totalPages = Math.ceil(resp.count / 9);
        this.pages=totalPages;
        console.log('el número total de páginas es', totalPages);
      })
    ).subscribe();
  }

get pagesArray(): number[] {
  const arr: number[] = [];
  for(let i =0; i< this.pages; i++){
    arr.push(i + 1);
  }
  return arr
}
  goPage(item: number) {
   console.log('pagina seleccionada', item);
    this.currentPage= item;
    this.paginationService.currentPage.set(item);
  }
}
