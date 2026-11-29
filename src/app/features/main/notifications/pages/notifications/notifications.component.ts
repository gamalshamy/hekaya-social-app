import { Component, inject, OnInit, signal } from '@angular/core';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { finalize } from 'rxjs';
import { AppNotification } from '../../models/notifications-response.interface';
import { NotificationsService } from '../../services/notifications.service';

@Component({
  selector: 'app-notifications',
  imports: [InfiniteScrollDirective],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css',
})
export class NotificationsComponent implements OnInit {
  private readonly notificationsService = inject(NotificationsService);

  readonly notifications = signal<AppNotification[]>([]);
  readonly nextPage = signal<number | null>(1);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  readonly unreadOnly = signal(false);
  readonly unreadCount = signal(0);

  readonly isMarkingAllAsRead = signal(false);

  private readonly pageLimit = 10;

  ngOnInit(): void {
    this.loadNotifications();
    this.loadUnreadCount();
  }

  loadNotifications(): void {
    const page = this.nextPage();

    if (page === null || this.isLoading()) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.notificationsService
      .getNotifications(this.unreadOnly(), page, this.pageLimit)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.notifications.update((current) => {
            const existingIds = new Set(
              current.map((notification) => notification._id),
            );

            const newNotifications =
              response.data.notifications.filter(
                (notification) => !existingIds.has(notification._id),
              );

            return [...current, ...newNotifications];
          });

          const pagination = response.meta.pagination;

          this.nextPage.set(
            pagination.nextPage ??
            (pagination.currentPage < pagination.numberOfPages
              ? pagination.currentPage + 1
              : null),
          );
        },

        error: (error) => {
          this.error.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to load notifications. Please try again.',
          );

          console.error('Failed to load notifications:', error);
        },
      });
  }

  retry(): void {
    this.loadNotifications();
  }

  changeFilter(unread: boolean): void {
    if (this.unreadOnly() === unread || this.isLoading()) return;

    this.unreadOnly.set(unread);
    this.notifications.set([]);
    this.nextPage.set(1);
    this.error.set(null);

    this.loadNotifications();
  }

  loadUnreadCount(): void {
    this.notificationsService.getUnreadCount().subscribe({
      next: (response) => {
        this.unreadCount.set(response.data.unreadCount);
      },
      error: (error) => {
        console.error('Failed to load unread notifications count:', error);
      },
    });
  }

  formatTimeAgo(date: string): string {
    const timestamp = new Date(date).getTime();
    const now = Date.now();

    const seconds = Math.floor((now - timestamp) / 1000);

    if (Number.isNaN(timestamp) || seconds < 0) return 'Just now';

    if (seconds < 60) return 'Just now';

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;

    const weeks = Math.floor(days / 7);
    if (days < 30) return `${weeks}w ago`;

    const months = Math.floor(days / 30);
    if (days < 365) return `${months}mo ago`;

    const years = Math.floor(days / 365);
    return `${years}y ago`;
  }

  markAsRead(notification: AppNotification): void {
    if (notification.isRead) return;

    const previousNotifications = this.notifications();
    const previousUnreadCount = this.unreadCount();

    this.notifications.update((current) =>
      current.map((item) =>
        item._id === notification._id
          ? { ...item, isRead: true }
          : item
      )
    );

    this.unreadCount.update((count) => Math.max(0, count - 1));

    this.notificationsService.markAsRead(notification._id).subscribe({
      next: (response) => {
        const updatedNotification = response.data.notification;

        this.notifications.update((current) =>
          current.map((item) =>
            item._id === notification._id
              ? updatedNotification
              : item
          )
        );
      },
      error: (error) => {
        this.notifications.set(previousNotifications);
        this.unreadCount.set(previousUnreadCount);

        console.error('Failed to mark notification as read:', error);
      },
    });
  }

  markAllAsRead(): void {
    if (this.unreadCount() === 0 || this.isMarkingAllAsRead()) return;

    const previousNotifications = this.notifications();
    const previousUnreadCount = this.unreadCount();

    this.isMarkingAllAsRead.set(true);

    this.notifications.update((current) =>
      current.map((notification) => ({
        ...notification,
        isRead: true,
      }))
    );

    this.unreadCount.set(0);

    this.notificationsService
      .markAllAsRead()
      .pipe(finalize(() => this.isMarkingAllAsRead.set(false)))
      .subscribe({
        next: (response) => {
          console.log('Notifications marked as read:', response.data.modifiedCount);
        },
        error: (error) => {
          this.notifications.set(previousNotifications);
          this.unreadCount.set(previousUnreadCount);

          console.error('Failed to mark all notifications as read:', error);
        },
      });
  }
}
