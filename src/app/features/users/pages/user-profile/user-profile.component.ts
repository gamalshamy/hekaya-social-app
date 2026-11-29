import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProfileUser } from '../../models/user-profile.interface';
import { UsersService } from '../../services/users.service';
import { finalize } from 'rxjs';
import { DatePipe } from '@angular/common';
import { UserPostsComponent } from '../../components/user-posts/user-posts.component';
import { FollowSuggestionsSidebarComponent } from '../../components/follow-suggestions-sidebar/follow-suggestions-sidebar.component';

@Component({
  selector: 'app-user-profile',
  imports: [DatePipe, UserPostsComponent, FollowSuggestionsSidebarComponent],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.css',
})
export class UserProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly usersService = inject(UsersService);

  readonly user = signal<ProfileUser | null>(null);
  readonly isFollowing = signal(false);

  readonly isLoading = signal(false);
  readonly isFollowLoading = signal(false);

  readonly error = signal<string | null>(null);
  readonly followError = signal<string | null>(null);

  private userId: string | null = null;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const userId = params.get('userId');

      if (!userId) {
        this.error.set('User not found.');
        return;
      }

      this.userId = userId;
      this.loadUserProfile();
    });
  }

  loadUserProfile(): void {
    if (!this.userId) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.usersService
      .getUserProfile(this.userId)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.user.set(response.data.user);
          this.isFollowing.set(response.data.isFollowing);
        },
        error: (error) => {
          this.error.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to load this profile. Please try again.'
          );

          console.error('Load user profile error:', error);
        },
      });
  }

  toggleFollow(): void {
    const currentUser = this.user();

    if (!currentUser || this.isFollowLoading()) return;

    this.isFollowLoading.set(true);
    this.followError.set(null);

    this.usersService
      .followUser(currentUser._id)
      .pipe(finalize(() => this.isFollowLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.isFollowing.set(response.data.following);

          this.user.update((user) =>
            user
              ? {
                ...user,
                followersCount: response.data.followersCount,
              }
              : null
          );
        },
        error: (error) => {
          this.followError.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to update follow status. Please try again.'
          );

          console.error('Follow/unfollow error:', error);
        },
      });
  }

  retry(): void {
    this.loadUserProfile();
  }
}
