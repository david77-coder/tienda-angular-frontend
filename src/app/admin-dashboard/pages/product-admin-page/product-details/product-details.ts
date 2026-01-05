import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import {
  Gender,
  Product,
} from '../../../../products/interfaces/product.interface';
import { ProductCarouselComponent } from '@products/components/product-carousel/product-carousel.component';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from 'src/app/utils/form-utils';
import { FormErrorLabel } from '@shared/components/form-error-label/form-error-label';
import { ProductsService } from '../../../../products/services/products.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-product-details',
  imports: [ProductCarouselComponent, ReactiveFormsModule, FormErrorLabel],
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  product = input.required<Product>();
  ProductsService = inject(ProductsService);
  tempImages = signal<string[]>([]);

  imagesToCarousel = computed(()=>{
     const currentProductImage = [...this.product().images, ...this.tempImages()];
     return currentProductImage;

  })

  imageFileList: FileList | undefined = undefined;

  wasSaved = signal(false);

  router = inject(Router);

  fb = inject(FormBuilder);

  productForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    slug: [
      '',
      [Validators.required, Validators.pattern(FormUtils.slugPattern)],
    ],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sizes: [['']],
    images: [[]],
    tags: [''],
    gender: [
      'men',
      [Validators.required, Validators.pattern(/men|women|kid|unisex/)],
    ],
  });

  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  ngOnInit(): void {
    this.setFormValue(this.product());
  }

  setFormValue(formLike: Partial<Product>) {
    this.productForm.patchValue(formLike as any);
    this.productForm.patchValue({ tags: formLike.tags?.join(', ') });
  }

  onSizeClicked(size: string) {
    const currentSizes = this.productForm.value.sizes ?? [];
    if (currentSizes.includes(size)) {
      currentSizes.splice(currentSizes.indexOf(size), 1);
    } else {
      currentSizes.push(size);
    }
  }

  async onSubmit() {
    const isValid = this.productForm.valid;
    this.productForm.markAllAsTouched();

    if (!isValid) {
      return;
    }
    const formValue = this.productForm.value;
    // Al hacerlo partail pone todos los campos como opcionales
    const productLike: Partial<Product> = {
      ...(formValue as any),
      tags: formValue.tags
        ?.toString()
        .toLowerCase()
        .split(',')
        .map((tag) => tag.trim() ?? []),
    };

    if (this.product().id === 'new') {
      const product = await firstValueFrom(
          this.ProductsService.createProduct(productLike, this.imageFileList)
      );
      //crear producto
      this.router.navigate(['/admin/products/', product.id]);


    } else {
          await firstValueFrom(
          this.ProductsService.updateProduct(this.product().id, productLike, this.imageFileList)
          )
    }
    this.wasSaved.set(true);
    setTimeout(() => {
      this.wasSaved.set(false);
    }, 3000);
  }

  //manejo de imagenes
  onFilesChanged(event: Event) {
    const fileList = (event.target as HTMLInputElement).files;
    this.imageFileList = fileList ?? undefined;

    const imageUrls = Array.from(fileList ?? []).map(file => URL.createObjectURL(file));
    console.log({imageUrls});

    this.tempImages.set(imageUrls);

    }


}
