import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as signalR from '@microsoft/signalr';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  entityType: string;
  entityId: string;
  createdAt: Date;
  isRead: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'https://localhost:7161'; 
  private hubConnection!: signalR.HubConnection;

  notifications = signal<AppNotification[]>([]);
  unreadCount = computed(() => this.notifications().filter(n => !n.isRead).length);

  startConnection() {
    // SSR Check & Token Retrieval
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('jwt_token');
    if (!token) return;

    this.hubConnection = new signalR.HubConnectionBuilder()
      // Send token in WebSocket handshake
      .withUrl(`${this.baseUrl}/hubs/notifications`, {
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection.start()
      .then(() => console.log('✅ SignalR Connected Securely'))
      .catch(err => console.error('❌ SignalR Error:', err));

    this.hubConnection.on('ReceiveNotification', (notif: AppNotification) => {
      this.notifications.update(current =>[notif, ...current]);
    });
  }

  loadUserNotifications(userId: string) {
    this.http.get<AppNotification[]>(`${this.baseUrl}/api/notification`)
      .subscribe(data => this.notifications.set(data));
  }

  markAsRead(notificationId: string, userId: string) {
    this.http.put(`${this.baseUrl}/api/notification/read/${notificationId}`, {})
      .subscribe(() => {
        this.notifications.update(current => 
          current.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
      });
  }
}