import { Component, inject, input, signal } from '@angular/core';
import { UsersService } from '../../services/users.service';
import { Post } from '../../../main/models/post.interface';
import { finalize } from 'rxjs';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { SkeletonPostComponent } from '../../../main/components/skeleton-post/skeleton-post.component';
import { PostCardComponent } from '../../../main/components/post-card/post-card.component';

@Component({
  selector: 'app-user-posts',
  imports: [InfiniteScrollDirective, SkeletonPostComponent, PostCardComponent],
  templateUrl: './user-posts.component.html',
  styleUrl: './user-posts.component.css',
})
export class UserPostsComponent {
  readonly userId = input.required<string>();

  private readonly usersService = inject(UsersService);

  readonly posts = signal<Post[]>([]);
  readonly totalPosts = signal(0);
  readonly nextPage = signal<number | null>(1);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly pageLimit = 10;

  ngOnInit(): void {
    this.loadPosts();
  }

  loadPosts(): void {
    const page = this.nextPage();

    if (page === null || this.isLoading()) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.usersService
      .getUserPosts(this.userId(), page, this.pageLimit)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.posts.update((current) => {
            const existingIds = new Set(current.map((post) => post._id));

            const newPosts = response.data.posts.filter(
              (post) => !existingIds.has(post._id)
            );

            return [...current, ...newPosts];
          });

          const pagination = response.meta.pagination;

          this.totalPosts.set(pagination.total);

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
            'Unable to load posts. Please try again.'
          );
        },
      });
  }

  refreshPosts(): void {
    this.posts.set([]);
    this.nextPage.set(1);
    this.totalPosts.set(0);
    this.error.set(null);
    this.loadPosts();
  }

  onPostDeleted(postId: string): void {
    this.posts.update((current) =>
      current.filter((post) => post._id !== postId)
    );

    this.totalPosts.update((total) => Math.max(0, total - 1));
  }

  onPostShared(newPost: Post): void {
    this.posts.update((current) => [newPost, ...current]);
    this.totalPosts.update((total) => total + 1);
  }

  retry(): void {
    this.loadPosts();
  }
}
