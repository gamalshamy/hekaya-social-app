import { Component, inject, OnInit, signal } from '@angular/core';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { UsersService } from '../../services/users.service';
import { SuggestedUser } from '../../models/follow-suggestions.interface';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-follow-suggestions-card',
  imports: [InfiniteScrollDirective],
  templateUrl: './follow-suggestions-card.component.html',
  styleUrl: './follow-suggestions-card.component.css',
})
export class FollowSuggestionsCardComponent implements OnInit {
  private readonly usersService = inject(UsersService);

  readonly suggestions = signal<SuggestedUser[]>([]);
  readonly nextPage = signal<number | null>(1);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly pageLimit = 50;

  readonly followingIds = signal<Set<string>>(new Set());
  readonly loadingFollowIds = signal<Set<string>>(new Set());
  readonly followError = signal<string | null>(null);

  ngOnInit(): void {
    this.loadSuggestions();
  }

  loadSuggestions(): void {
    const page = this.nextPage();

    if (page === null || this.isLoading()) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.usersService
      .getFollowSuggestions(page, this.pageLimit)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.suggestions.update((current) => {
            const existingIds = new Set(
              current.map((user) => user._id)
            );

            const newSuggestions = response.data.suggestions.filter(
              (user) => !existingIds.has(user._id)
            );

            return [...current, ...newSuggestions];
          });

          const pagination = response.meta.pagination;

          this.nextPage.set(
            pagination.currentPage < pagination.numberOfPages
              ? pagination.currentPage + 1
              : null
          );
        },
        error: (error) => {
          this.error.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to load suggestions. Please try again.'
          );
        },
      });
  }

  retry(): void {
    this.loadSuggestions();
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

    this.loadingFollowIds.update((current) => {
      const updated = new Set(current);
      updated.add(userId);
      return updated;
    });

    this.followError.set(null);

    this.usersService
      .followUser(userId)
      .pipe(
        finalize(() => {
          this.loadingFollowIds.update((current) => {
            const updated = new Set(current);
            updated.delete(userId);
            return updated;
          });
        })
      )
      .subscribe({
        next: (response) => {
          const { following, followersCount } = response.data;

          this.followingIds.update((current) => {
            const updated = new Set(current);

            if (following) {
              updated.add(userId);
            } else {
              updated.delete(userId);
            }

            return updated;
          });

          this.suggestions.update((current) =>
            current.map((suggestedUser) =>
              suggestedUser._id === userId
                ? { ...suggestedUser, followersCount }
                : suggestedUser
            )
          );
        },
        error: (error) => {
          this.followError.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to update follow status. Please try again.'
          );
        },
      });
  }
}