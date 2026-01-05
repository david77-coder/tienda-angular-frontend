import { Product } from '@products/interfaces/product.interface';
import { Component, inject, linkedSignal, signal } from '@angular/core';

import { ProductTable } from '@products/components/product-table/product-table';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductsService } from '@products/services/products.service';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { PaginationComponent  } from '@shared/components/pagination-page/pagination-page';
import { RouterLink } from "@angular/router";

@Component({
  standalone: true,
  selector: 'app-products-admin-page',
  imports: [ProductTable, PaginationComponent, RouterLink],
  templateUrl: './products-admin-page.html',
})
export class ProductsAdminPage {
  producstService = inject(ProductsService);
  paginationService = inject(PaginationService);

  produtctPerPage = signal<number>(10);

     productsResource = rxResource({
      request: () => ({
        page: this.paginationService.currentPage() -1,
        limit: this.produtctPerPage(),
      }),
      loader: ({ request }) => {
        return this.producstService.getProducts({
          offset: request.page * 9,
          limit: request.limit,

        });
      },
    });

}

