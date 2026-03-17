export interface Product {
  _id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: number;
  reviewCount: number;
  stock: number;
  brand?: string;
  originalPrice?: number;
  createdAt?: Date;
  updatedAt?: Date;
}
