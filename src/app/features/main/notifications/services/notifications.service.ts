import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { AppNotification, NotificationsResponse } from '../models/notifications-response.interface';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.baseUrl;

  getNotifications(unread = false, page = 1, limit = 10): Observable<NotificationsResponse> {
    const params = new HttpParams()
      .set('unread', unread)
      .set('page', page)
      .set('limit', limit);

    return this.http.get<NotificationsResponse>(
      `${this.apiUrl}/notifications`,
      { params },
    );
  }

  getUnreadCount():
    Observable<{
      success: boolean;
      message: string;
      data: {
        unreadCount: number;
      };
    }> {
    return this.http.get<{
      success: boolean;
      message: string;
      data: {
        unreadCount: number;
      };
    }>(`${this.apiUrl}/notifications/unread-count`);
  }

  markAsRead(notificationId: string):
    Observable<{
      success: boolean;
      message: string;
      data: {
        notification: AppNotification;
      };
    }> {
    return this.http.patch<{
      success: boolean;
      message: string;
      data: {
        notification: AppNotification;
      };
    }>(`${this.apiUrl}/notifications/${notificationId}/read`, {});
  }

  markAllAsRead(): Observable<{
    success: boolean;
    message: string;
    data: {
      modifiedCount: number;
    };
  }> {
    return this.http.patch<{
      success: boolean;
      message: string;
      data: {
        modifiedCount: number;
      };
    }>(`${this.apiUrl}/notifications/read-all`, {});
  }
}
