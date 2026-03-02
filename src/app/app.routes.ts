import { Routes } from '@angular/router';
import { ProductCreateComponent } from './product-create.component';
import { ProductDetailsComponent } from './product-details.component';

export const routes: Routes = [
  { path: '', component: ProductCreateComponent },
  { path: 'product/:id', component: ProductDetailsComponent } 
];
