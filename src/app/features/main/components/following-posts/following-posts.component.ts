import { Component, inject, signal } from '@angular/core';
import { PostsService } from '../../services/posts.service';
import { Post } from '../../models/post.interface';
import { finalize } from 'rxjs';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { PostCardComponent } from '../post-card/post-card.component';

@Component({
  selector: 'app-following-posts',
  imports: [InfiniteScrollDirective, PostCardComponent],
  templateUrl: './following-posts.component.html',
  styleUrl: './following-posts.component.css',
})
export class FollowingPostsComponent {
  private readonly postsService = inject(PostsService);

  readonly posts = signal<Post[]>([]);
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

    this.postsService
      .getPostsFeed('following', page, this.pageLimit)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.posts.update((currentPosts) => {
            const existingIds = new Set(
              currentPosts.map((post) => post._id)
            );

            const newPosts = response.data.posts.filter(
              (post) => !existingIds.has(post._id)
            );

            return [...currentPosts, ...newPosts];
          });

          const pagination = response.meta.pagination;

          this.nextPage.set(
            pagination.nextPage ??
            (pagination.currentPage < pagination.numberOfPages
              ? pagination.currentPage + 1
              : null)
          );
        },
        error: (error) => {
          this.error.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to load following posts. Please try again.'
          );
        },
      });
  }

  retry(): void {
    this.loadPosts();
  }
}
