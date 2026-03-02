import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './navbar.component';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NotificationService } from './notification.service';

@Component({
  selector: 'app-root',
  imports:[RouterOutlet, NavbarComponent, FormsModule],
  template: `
    @if (!isLoggedIn) {
      <div class="auth-container">
        <h2>System Login</h2>
        <div class="form-group">
          <input [(ngModel)]="usernameInput" placeholder="Enter Username (e.g., Alice)" />
        </div>
        <div class="form-group">
          <select [(ngModel)]="roleInput">
            <option value="Admin">Admin (Receives Alerts)</option>
            <option value="Staff">Staff (Creates Products)</option>
          </select>
        </div>
        <div class="actions">
          <button class="btn-secondary" (click)="register()">1. Register User</button>
          <button class="btn-primary" (click)="login()">2. Login</button>
        </div>
      </div>
    } @else {
      <!-- Top Navigation Bar containing the Bell Icon -->
      <app-navbar (onLogout)="logout()"></app-navbar>

      <!-- Page Content (Either Create Product or Product Details) -->
      <main>
        <router-outlet></router-outlet>
      </main>
    }
  `,
  styles:[`
    main { background: #f8f9fa; min-height: 100vh; font-family: Arial, sans-serif; }
    .auth-container { max-width: 400px; margin: 100px auto; padding: 30px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); text-align: center; font-family: Arial, sans-serif; }
    .form-group { margin-bottom: 15px; }
    input, select { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    .actions { display: flex; gap: 10px; justify-content: center; }
    button { padding: 10px 15px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; }
    .btn-primary { background: #1976d2; color: white; }
    .btn-secondary { background: #e0e0e0; color: #333; }
  `]
})
export class App implements OnInit {
  http = inject(HttpClient);
  notifyService = inject(NotificationService);

  isLoggedIn = false;
  usernameInput = '';
  roleInput = 'Admin';
  baseUrl = 'https://localhost:7161';

  ngOnInit() {
    // Check local storage only if running in the browser
    if (typeof window !== 'undefined') {
      this.isLoggedIn = !!localStorage.getItem('jwt_token');
    }
  }

  register() {
    if (!this.usernameInput) return alert('Enter a username');
    this.http.post(`${this.baseUrl}/api/auth/register`, { 
      username: this.usernameInput, 
      role: this.roleInput 
    }).subscribe({
      next: () => alert('Registered successfully! Now click Login.'),
      error: (err) => alert('Registration failed. User might already exist.')
    });
  }

  login() {
    if (!this.usernameInput) return alert('Enter a username');
    this.http.post<any>(`${this.baseUrl}/api/auth/login`, `"${this.usernameInput}"`, {
      headers: { 'Content-Type': 'application/json' }
    }).subscribe({
      next: (res) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('jwt_token', res.token);
          localStorage.setItem('user_id', res.userId);
          localStorage.setItem('username', res.username);
        }
        this.isLoggedIn = true;
      },
      error: () => alert('Login failed. Did you register first?')
    });
  }

  logout() {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
    this.isLoggedIn = false;
    window.location.reload();
  }
}