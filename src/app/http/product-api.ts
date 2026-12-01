import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface Product { id: number; title: string; price: number; }
export interface ProductList { products: Product[]; total: number; skip: number; limit: number; }

// HttpClient needs no provideHttpClient() in Angular 22: it is provided in the root and uses fetch.
@Service()
export class ProductApi {
  private readonly http = inject(HttpClient);
  private readonly base = 'https://dummyjson.com/products';

  getProduct(id: number) {
    return this.http.get<Product>(`${this.base}/${id}?select=title,price`);
  }
  getPage(limit: number, skip: number) {
    const params = new HttpParams().set('limit', limit).set('skip', skip).set('select', 'title,price');
    return this.http.get<ProductList>(this.base, { params });
  }
  getProductResponse(id: number) {
    return this.http.get<Product>(`${this.base}/${id}?select=title`, { observe: 'response' });   // status, headers, body
  }
  addProduct(title: string, price: number) {
    return this.http.post<Product>(`${this.base}/add`, { title, price });
  }
  updatePrice(id: number, price: number) {
    return this.http.patch<Product>(`${this.base}/${id}`, { price });
  }
  deleteProduct(id: number) {
    return this.http.delete<{ id: number; isDeleted: boolean; deletedOn: string }>(`${this.base}/${id}`);
  }
}
