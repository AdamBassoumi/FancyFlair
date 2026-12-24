export interface Category {
  id: number;
  name: string;
}

export interface ProductSummary {
  id: number;
  name: string;
  price: number;
  image: string;
  addedOn: string;
  categoryId: number;
  shopId: number;
  shopName: string;
  /** Null until somebody writes a review. */
  rating: number | null;
  reviewCount: number;
}

export interface Review {
  id: number;
  authorId: number;
  author: string;
  text: string;
  rating: number;
  writtenOn: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  addedOn: string;
  categoryId: number;
  categoryName: string;
  shopId: number;
  shopName: string;
  reviews: Review[];
}

export interface Shop {
  id: number;
  name: string;
  description: string;
  openedOn: string;
  products: ProductSummary[];
}

export interface Me {
  id: number;
  name: string;
  shopId: number | null;
  wishlist: number[];
  followedShops: { id: number; name: string }[];
}
