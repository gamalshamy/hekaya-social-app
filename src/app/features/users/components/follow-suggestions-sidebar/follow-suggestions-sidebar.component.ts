import { Component, inject, OnInit, signal } from '@angular/core';
import { UsersService } from '../../services/users.service';
import { SuggestedUser } from '../../models/follow-suggestions.interface';
import { finalize } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-follow-suggestions-sidebar',
  imports: [RouterLink],
  templateUrl: './follow-suggestions-sidebar.component.html',
  styleUrl: './follow-suggestions-sidebar.component.css',
})
export class FollowSuggestionsSidebarComponent implements OnInit {
  private readonly usersService = inject(UsersService);

  readonly suggestions = signal<SuggestedUser[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  readonly followingIds = signal<Set<string>>(new Set());
  readonly loadingFollowIds = signal<Set<string>>(new Set());

  ngOnInit(): void {
    this.loadSuggestions();
  }

  loadSuggestions(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.usersService
      .getFollowSuggestions(1, 5)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.suggestions.set(response.data.suggestions.slice(0, 10));
        },
        error: (error) => {
          this.error.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to load suggestions.'
          );
        },
      });
  }

  isFollowing(userId: string): boolean {
    return this.followingIds().has(userId);
  }

  isFollowLoading(userId: string): boolean {
    return this.loadingFollowIds().has(userId);
  }

  toggleFollow(user: SuggestedUser): void {
    const userId = user._id;

    if (this.isFollowLoading(userId)) return;

    this.loadingFollowIds.update(current => {
      const updated = new Set(current);
      updated.add(userId);
      return updated;
    });

    this.usersService.followUser(userId)
      .pipe(
        finalize(() => {
          this.loadingFollowIds.update(current => {
            const updated = new Set(current);
            updated.delete(userId);
            return updated;
          });
        })
      )
      .subscribe({
        next: response => {
          const { following, followersCount } = response.data;

          this.followingIds.update(current => {
            const updated = new Set(current);

            if (following) {
              updated.add(userId);
            } else {
              updated.delete(userId);
            }

            return updated;
          });

          this.suggestions.update(current =>
            current.map(item =>
              item._id === userId
                ? { ...item, followersCount }
                : item
            )
          );
        },
        error: error => {
          console.error('Follow/unfollow error:', error);
        }
      });
  }
}