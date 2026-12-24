import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Category, Me, Product, ProductSummary, Shop } from './models';

/** Every call to the backend. */
@Injectable({ providedIn: 'root' })
export class Api {
  constructor(private http: HttpClient) {}

  me(): Observable<Me | null> {
    return this.http.get<Me | null>('/api/me');
  }

  login(email: string, password: string): Observable<void> {
    const body = new URLSearchParams({ email, password }).toString();
    return this.http.post<void>('/api/login', body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  }

  logout(): Observable<void> {
    return this.http.post<void>('/api/logout', null);
  }

  register(form: { name: string; email: string; password: string }): Observable<void> {
    return this.http.post<void>('/api/register', form);
  }

  setWished(productId: number, wished: boolean): Observable<void> {
    return this.switch(`/api/me/wishlist/${productId}`, wished);
  }

  setFollowed(shopId: number, followed: boolean): Observable<void> {
    return this.switch(`/api/me/shops/${shopId}`, followed);
  }

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>('/api/categories');
  }

  products(): Observable<ProductSummary[]> {
    return this.http.get<ProductSummary[]>('/api/products');
  }

  product(id: number): Observable<Product> {
    return this.http.get<Product>(`/api/products/${id}`);
  }

  /** Creates a product, or changes the one with this id. */
  saveProduct(id: number | null, form: FormData): Observable<unknown> {
    return id ? this.http.put(`/api/products/${id}`, form) : this.http.post('/api/products', form);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`/api/products/${id}`);
  }

  review(productId: number, review: { text: string; rating: number }): Observable<void> {
    return this.http.post<void>(`/api/products/${productId}/reviews`, review);
  }

  shop(id: number): Observable<Shop> {
    return this.http.get<Shop>(`/api/shops/${id}`);
  }

  openShop(form: { name: string; description: string }): Observable<void> {
    return this.http.post<void>('/api/shops', form);
  }

  private switch(url: string, on: boolean): Observable<void> {
    return on ? this.http.put<void>(url, null) : this.http.delete<void>(url);
  }
}
