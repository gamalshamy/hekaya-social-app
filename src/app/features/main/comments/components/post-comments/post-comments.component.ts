import { Component, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { finalize } from 'rxjs';
import { PostComment } from '../../models/comments-response.interface';
import { CommentsService } from '../../services/comments.service';
import { CreateCommentResponse } from '../../models/create-comment-response.interface';
import { CreateCommentComponent } from '../create-comment/create-comment.component';
import { CommentRepliesComponent } from '../comment-replies/comment-replies.component';
import { AuthService } from '../../../../auth/services/auth.service';

@Component({
  selector: 'app-post-comments',
  imports: [InfiniteScrollDirective, CreateCommentComponent, CommentRepliesComponent],
  templateUrl: './post-comments.component.html',
  styleUrl: './post-comments.component.css',
})
export class PostCommentsComponent implements OnInit, OnDestroy {
  private readonly commentsService = inject(CommentsService);
  private readonly authService = inject(AuthService);

  readonly likingCommentIds = signal<Set<string>>(new Set());
  readonly commentLikeError = signal<string | null>(null);


  readonly postId = input.required<string>();

  readonly comments = signal<PostComment[]>([]);
  readonly totalComments = signal(0);
  readonly nextPage = signal<number | null>(1);

  readonly isLoadingComments = signal(false);
  readonly commentsError = signal<string | null>(null);

  private readonly pageLimit = 10;

  readonly activeRepliesCommentId = signal<string | null>(null);



  readonly currentTime = signal(Date.now());
  private refreshInterval?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.loadComments();

    this.refreshInterval = setInterval(() => {
      this.currentTime.set(Date.now());
    }, 60000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  formatCommentDate(date: string): string {
    const commentTimestamp = new Date(date).getTime();

    if (isNaN(commentTimestamp)) {
      return '';
    }

    const diffInSeconds = Math.floor(
      (this.currentTime() - commentTimestamp) / 1000,
    );

    if (diffInSeconds < 0 || diffInSeconds < 60) {
      return 'Just now';
    }

    const minutes = Math.floor(diffInSeconds / 60);

    if (minutes < 60) {
      return `${minutes}m ago`;
    }

    const hours = Math.floor(diffInSeconds / 3600);

    if (hours < 24) {
      return `${hours}h ago`;
    }

    const days = Math.floor(diffInSeconds / 86400);

    if (days < 7) {
      return `${days}d ago`;
    }

    const weeks = Math.floor(days / 7);

    if (weeks < 4) {
      return `${weeks}w ago`;
    }

    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(date));
  }

  loadComments(): void {
    const page = this.nextPage();

    if (page === null || this.isLoadingComments()) {
      return;
    }

    this.isLoadingComments.set(true);
    this.commentsError.set(null);

    this.commentsService
      .getPostComments(this.postId(), page, this.pageLimit)
      .pipe(
        finalize(() => this.isLoadingComments.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.comments.update((currentComments) => {
            const existingIds = new Set(
              currentComments.map((comment) => comment._id),
            );

            const newComments = response.data.comments.filter(
              (comment) => !existingIds.has(comment._id),
            );

            return [...currentComments, ...newComments];
          });

          const pagination = response.meta.pagination;

          this.totalComments.set(pagination.total);

          this.nextPage.set(
            pagination.currentPage < pagination.numberOfPages
              ? pagination.currentPage + 1
              : null,
          );
        },

        error: (error) => {
          this.commentsError.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to load comments. Please try again.',
          );

          console.error('Failed to load post comments:', error);
        },
      });
  }

  retry(): void {
    this.loadComments();
  }

  onCommentCreated(
    comment: CreateCommentResponse['data']['comment'],
  ): void {
    this.comments.update((currentComments) => [
      { ...comment, repliesCount: 0 },
      ...currentComments,
    ]);

    this.totalComments.update((total) => total + 1);
  }

  toggleRepliesComments(commentId: string): void {
    this.activeRepliesCommentId.update((current) =>
      current === commentId ? null : commentId
    );
  }

  isCommentLiked(comment: PostComment): boolean {
    const userId = this.authService.getCurrentUserId();

    return !!userId && comment.likes.includes(userId);
  }

  getCommentLikesCount(comment: PostComment): number {
    return comment.likes.length;
  }

  toggleCommentLike(commentId: string): void {
    const userId = this.authService.getCurrentUserId();

    if (!userId) {
      this.commentLikeError.set('Please login to like comments.');
      return;
    }

    if (this.likingCommentIds().has(commentId)) return;

    const comment = this.comments().find(
      (item) => item._id === commentId,
    );

    if (!comment) return;

    this.commentLikeError.set(null);

    const previousLikes = [...comment.likes];
    const wasLiked = previousLikes.includes(userId);

    this.comments.update((current) =>
      current.map((item) => {
        if (item._id !== commentId) return item;

        return {
          ...item,
          likes: wasLiked
            ? item.likes.filter((id) => id !== userId)
            : [...item.likes, userId]
        };
      }),
    );

    this.likingCommentIds.update((current) => {
      const updated = new Set(current);
      updated.add(commentId);
      return updated;
    });

    this.commentsService
      .likeComment(this.postId(), commentId)
      .pipe(
        finalize(() => {
          this.likingCommentIds.update((current) => {
            const updated = new Set(current);
            updated.delete(commentId);
            return updated;
          });
        }),
      )
      .subscribe({
        next: (response) => {
          const updatedComment = response.data.comment;

          this.comments.update((current) =>
            current.map((item) =>
              item._id === commentId
                ? {
                  ...item,
                  likes: updatedComment.likes,
                }
                : item,
            ),
          );
        },

        error: (error) => {
          this.comments.update((current) =>
            current.map((item) =>
              item._id === commentId
                ? {
                  ...item,
                  likes: previousLikes,
                }
                : item,
            ),
          );

          this.commentLikeError.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to update comment like. Please try again.',
          );
        },
      });
  }
}
