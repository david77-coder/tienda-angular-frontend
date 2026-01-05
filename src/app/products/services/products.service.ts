import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Gender,
  Product,
  ProductsResponse,
} from '@products/interfaces/product.interface';
import { forkJoin, map, Observable, of, switchMap, switchMapTo, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { User } from '../../auth/interfaces/user.interface';

const baseUrl = environment.baseUrl;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Men,
  tags: [],
  images: [],
  user: {} as User,
};

@Injectable({ providedIn: 'root' })
export class ProductsService {

 private http = inject(HttpClient);
  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map<string, Product>();

  getProducts(options: Options): Observable<ProductsResponse> {
    const { limit = 9, offset = 0, gender = '' } = options;
    const key = `${limit}-${offset}-${gender}`;
    if (this.productsCache.has(key)) {
      return of(this.productsCache.get(key)!);
    }
    //<ProductsResponse> --> espero que regrese algo de tipo ProductsResponse
    return this.http
      .get<ProductsResponse>(`${baseUrl}/products`, {
        params: {
          limit,
          offset,
          gender,
        },
      })
      .pipe(tap((resp) => console.log(resp)));
  }

  getProductByIdSlug(idSlug: string): Observable<Product> {
    return this.http.get<Product>(`${baseUrl}/products/${idSlug}`);
  }

  getProductById(id: string): Observable<Product> {
    if (id === 'new') {
      return of(emptyProduct);
    }
    return this.http.get<Product>(`${baseUrl}/products/${id}`);
  }

  updateProduct(
    id: string,
    ProductLike: Partial<Product>,
    imageFileList?: FileList
  ): Observable<Product> {

    const currentImages = ProductLike.images ?? [];
    debugger
    return this.updaloadImages(imageFileList)
      .pipe(
        map(imageNames => ({
          ...ProductLike,
          images: [...currentImages, ...imageNames]
        })),
      switchMap( (updateProduct) =>
        this.http.patch<Product>(`${baseUrl}/products/${id}`, updateProduct)
      ),
      tap( (product) => this.updateProductCache(product))
      )


    // return this.http
    //   .patch<Product>(`${baseUrl}/products/${id}`, ProductLike)
    //   .pipe(tap((product) => {this.updateProductCache(product);})
    //   );
  }


     createProduct(productLike: Partial<Product>, imageFileList?: FileList): Observable<Product> {
    return this.http.post<Product>(`${baseUrl}/products`, productLike).pipe(
      tap((product) => {
        return this.updateProductCache(product);
      })
    );
  }


  updateProductCache(product: Product) {
    const productId = product.id;
    this.productCache.set(productId, product);
    this.productsCache.forEach((productResponse) => {
      productResponse.products = productResponse.products.map((prod) => {
        if(prod.id === productId) {
          return product;
        }
        return prod;
      });
    });
    console.log('Cache de productos actualizada');
  }

  // Tomar un FileList y subirlo
  //FileList es un object que tiene una lista de files

  updaloadImages(images?:FileList): Observable<string[]>{
    if(!images) return of([])

      const uploadObservables = Array.from(images).map(imageFile =>
        this.uploadImage(imageFile)
      )

      return forkJoin(uploadObservables)
      .pipe(
        tap(imagesName => console.log(imagesName) )
      )
  }

   uploadImage (imageFile: File): Observable<string>{

    const formData = new FormData()
    formData.append("file", imageFile)

    return this.http.post<{fileName: string}>(`${baseUrl}/files/product`, formData)
    .pipe(map((resp) => resp.fileName))

   }


     }
