import { Component, inject, input, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { CommentRepliesResponse } from '../../models/comment-replies-response.interface';
import { CommentsService } from '../../services/comments.service';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { DatePipe } from '@angular/common';
import { CreateReplyComponent } from '../create-reply/create-reply.component';

type CommentReply = CommentRepliesResponse['data']['replies'][number];

@Component({
  selector: 'app-comment-replies',
  imports: [InfiniteScrollDirective, DatePipe, CreateReplyComponent],
  templateUrl: './comment-replies.component.html',
  styleUrl: './comment-replies.component.css',
})
export class CommentRepliesComponent implements OnInit {

  private readonly commentsService = inject(CommentsService);

  readonly postId = input.required<string>();
  readonly commentId = input.required<string>();

  readonly replies = signal<CommentReply[]>([]);
  readonly totalReplies = signal(0);
  readonly nextPage = signal<number | null>(1);

  readonly isLoadingReplies = signal(false);
  readonly repliesError = signal<string | null>(null);

  private readonly pageLimit = 10;

  ngOnInit(): void {
    this.loadReplies();
  }

  loadReplies(): void {
    const page = this.nextPage();

    if (page === null || this.isLoadingReplies()) {
      return;
    }

    this.isLoadingReplies.set(true);
    this.repliesError.set(null);

    this.commentsService
      .getCommentReplies(
        this.postId(),
        this.commentId(),
        page,
        this.pageLimit,
      )
      .pipe(
        finalize(() => this.isLoadingReplies.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.replies.update((currentReplies) => {
            const existingIds = new Set(
              currentReplies.map((reply) => reply._id),
            );

            const newReplies = response.data.replies.filter(
              (reply) => !existingIds.has(reply._id),
            );

            return [...currentReplies, ...newReplies];
          });

          const pagination = response.meta.pagination;

          this.totalReplies.set(pagination.total);

          this.nextPage.set(
            pagination.currentPage < pagination.numberOfPages
              ? pagination.currentPage + 1
              : null,
          );
        },

        error: (error) => {
          this.repliesError.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to load replies. Please try again.',
          );

          console.error('Failed to load comment replies:', error);
        },
      });
  }

  retry(): void {
    this.loadReplies();
  }

  onReplyCreated(reply: CommentRepliesResponse['data']['replies'][number]): void {
    this.replies.update((current) => [
      ...current,
      reply,
    ]);

    this.totalReplies.update((total) => total + 1);
  }
}
