import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-create',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="container">
      <h2>Create New Product</h2>
      <p>Typing a name and clicking save will trigger a backend process, which pushes a SignalR event back to the UI.</p>
      

      <input [(ngModel)]="productName" placeholder="Enter product name (e.g., iPhone 16)" />
      <button (click)="createProduct()" [disabled]="!productName">Save Product</button>
    </div>
  `,
  styles:[`
    .container { padding: 40px; text-align: center; }
    input { padding: 10px; width: 250px; margin-right: 10px; border-radius: 4px; border: 1px solid #ccc; }
    button { padding: 10px 20px; background: #4caf50; color: white; border: none; border-radius: 4px; cursor: pointer; }
    button:disabled { background: #ccc; cursor: not-allowed; }
  `]
})
export class ProductCreateComponent {
  http = inject(HttpClient);
  productName = '';
  baseUrl = 'https://localhost:7161'; 

  createProduct() {
    this.http.post(`${this.baseUrl}/api/product`, JSON.stringify(this.productName), {
      headers: { 'Content-Type': 'application/json' }
    }).subscribe(() => {
      this.productName = ''; 
    });
  }
}