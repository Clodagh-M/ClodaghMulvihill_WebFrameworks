// home-list.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TheVanityVaultData } from '../the-vanity-vault-data';

export class Product {
  _id!: string;
  productName!: string;
  brand!: string;
  category!: string;
  shadeColour!: string;
  rating!: number;
}

@Component({
  selector: 'app-home-list',
  templateUrl: './home-list.html',
  standalone: true,
  imports: [CommonModule],
  styleUrls: ['./home-list.css']
})
export class HomeList implements OnInit {
  constructor(private theVanityVaultData: TheVanityVaultData) { }

  products: Product[] = [];

  ngOnInit(): void {
    this.getProducts();
  }

  private getProducts(): void {
    this.theVanityVaultData
      .getProducts()
      .then((foundProducts: any[]) => {
        this.products = (foundProducts || []) as Product[];
      })
      .catch(error => {
        console.error('Error fetching products:', error);
        this.products = [];
      });
  }

  getStars(rating: number): { filled: boolean }[] {
    const stars: { filled: boolean }[] = [];
    for (let i = 1; i <= 5; i++) {
      stars.push({ filled: i <= rating });
    }
    return stars;
  }

  trackById(index: number, item: Product): string {
    return item._id;
  }
}
