import { Component, inject, OnInit, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationService } from './notification.service';
import { DatePipe, NgClass } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, DatePipe, NgClass],
  template: `
    <nav class="navbar">
      <div class="nav-left">
        <h2 routerLink="/">My Real-Time App</h2>
        <span class="welcome-text">Welcome, {{ username }}</span>
      </div>
      
      <div class="nav-right">
        <div class="notification-wrapper">
          <button class="bell-btn" (click)="toggleDropdown()">
            🔔 
            @if (notifyService.unreadCount() > 0) {
              <span class="badge">{{ notifyService.unreadCount() }}</span>
            }
          </button>

          @if (showDropdown) {
            <div class="dropdown">
              <div class="dropdown-header">Notifications</div>
              <div class="dropdown-body">
                @for (notif of notifyService.notifications(); track notif.id) {
                  <a [routerLink]="['/', notif.entityType, notif.entityId]" 
                     (click)="onNotificationClick(notif)"
                     [ngClass]="{'unread': !notif.isRead, 'read': notif.isRead}"
                     class="notification-item">
                    <strong>{{ notif.title }}</strong>
                    <p>{{ notif.message }}</p>
                    <small>{{ notif.createdAt | date:'shortTime' }}</small>
                  </a>
                } @empty {
                  <p class="empty-state">No new notifications</p>
                }
              </div>
            </div>
          }
        </div>
        <button class="logout-btn" (click)="onLogout.emit()">Logout</button>
      </div>
    </nav>
  `,
  styles:[`
    .navbar { display: flex; justify-content: space-between; align-items: center; padding: 10px 20px; background: #283593; color: white; }
    .nav-left, .nav-right { display: flex; align-items: center; gap: 20px; }
    .welcome-text { font-size: 14px; opacity: 0.8; }
    h2 { cursor: pointer; margin: 0; }
    .logout-btn { background: #d32f2f; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
    
    .notification-wrapper { position: relative; }
    .bell-btn { background: transparent; border: none; font-size: 24px; cursor: pointer; position: relative; padding: 5px; }
    .badge { position: absolute; top: 0; right: 0; background: #ff4081; color: white; font-size: 12px; border-radius: 50%; padding: 2px 6px; font-weight: bold; }
    
    .dropdown { position: absolute; right: 0; top: 45px; background: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); width: 320px; color: black; z-index: 1000; overflow: hidden; }
    .dropdown-header { padding: 12px; font-weight: bold; background: #f5f5f5; border-bottom: 1px solid #ddd; }
    .dropdown-body { max-height: 400px; overflow-y: auto; }
    .empty-state { padding: 20px; text-align: center; color: #777; margin: 0; }
    
    .notification-item { display: block; padding: 12px; text-decoration: none; border-bottom: 1px solid #eee; transition: background 0.2s; }
    .notification-item p { margin: 5px 0; font-size: 14px; color: #444; }
    .notification-item small { font-size: 11px; color: #888; }
    
    .unread { background: #e3f2fd; border-left: 4px solid #1976d2; }
    .read { background: #ffffff; border-left: 4px solid transparent; opacity: 0.8; }
    .notification-item:hover { background: #f9f9f9; }
  `]
})
export class NavbarComponent implements OnInit {
  notifyService = inject(NotificationService);
  onLogout = output<void>(); // Angular 19 Output syntax
  
  showDropdown = false;
  userId = ''; 
  username = '';

  ngOnInit() {
    if (typeof window !== 'undefined') {
      this.userId = localStorage.getItem('user_id') || '';
      this.username = localStorage.getItem('username') || '';
      
      if (this.userId) {
        this.notifyService.startConnection();
        this.notifyService.loadUserNotifications(this.userId);
      }
    }
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  onNotificationClick(notif: any) {
    if (!notif.isRead && this.userId) {
      this.notifyService.markAsRead(notif.id, this.userId);
    }
    this.showDropdown = false; 
  }
}