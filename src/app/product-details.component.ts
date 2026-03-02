import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product-details',
  standalone: true,
  template: `
    <div style="padding: 40px; text-align: center;">
      <h1>Product Details Page</h1>
      <h2>You are viewing product ID: <span style="color: red;">{{ productId }}</span></h2>
      <p>Notice how we dynamically routed here via the notification payload!</p>
    </div>
  `
})
export class ProductDetailsComponent {
  route = inject(ActivatedRoute);
  productId = this.route.snapshot.paramMap.get('id');
}
