import { Component, inject, OnInit, signal } from '@angular/core';
import { BookmarksService } from '../../services/bookmarks.service';
import { Post } from '../../../main/models/post.interface';
import { finalize } from 'rxjs';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { PostCardComponent } from '../../../main/components/post-card/post-card.component';

@Component({
  selector: 'app-bookmarks',
  imports: [InfiniteScrollDirective, PostCardComponent],
  templateUrl: './bookmarks.component.html',
  styleUrl: './bookmarks.component.css',
})
export class BookmarksComponent implements OnInit {
  private readonly bookmarksService = inject(BookmarksService);

  readonly bookmarks = signal<Post[]>([]);
  readonly nextPage = signal<number | null>(1);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly pageLimit = 10;

  ngOnInit(): void {
    this.loadBookmarks();
  }

  loadBookmarks(): void {
    const page = this.nextPage();

    if (page === null || this.isLoading()) return;

    this.isLoading.set(true);
    this.error.set(null);

    this.bookmarksService
      .getBookmarks(page, this.pageLimit)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.bookmarks.update((currentBookmarks) => {
            const existingIds = new Set(
              currentBookmarks.map((post) => post._id)
            );

            const newBookmarks = response.data.bookmarks.filter(
              (post) => !existingIds.has(post._id)
            );

            return [...currentBookmarks, ...newBookmarks];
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
            'Unable to load bookmarks. Please try again.'
          );
        },
      });
  }

  retry(): void {
    this.loadBookmarks();
  }
}
