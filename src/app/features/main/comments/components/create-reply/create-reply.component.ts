import { Component, inject, input, output, signal } from '@angular/core';
import { CommentsService } from '../../services/comments.service';
import { CreateReplyResponse } from '../../models/create-reply-response.interface';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-create-reply',
  imports: [],
  templateUrl: './create-reply.component.html',
  styleUrl: './create-reply.component.css',
})
export class CreateReplyComponent {
  private readonly commentsService = inject(CommentsService);

  readonly postId = input.required<string>();
  readonly commentId = input.required<string>();

  readonly replyCreated = output<CreateReplyResponse['data']['reply']>();

  readonly replyContent = signal('');
  readonly selectedImage = signal<File | null>(null);
  readonly imagePreview = signal<string | null>(null);

  readonly isSubmitting = signal(false);
  readonly replyError = signal<string | null>(null);

  onImageSelected(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.replyError.set('Please select a valid image.');
      inputElement.value = '';
      return;
    }

    this.replyError.set(null);
    this.clearImagePreview();

    this.selectedImage.set(file);
    this.imagePreview.set(URL.createObjectURL(file));
  }

  removeImage(): void {
    this.clearImagePreview();
    this.selectedImage.set(null);
  }

  private clearImagePreview(): void {
    const preview = this.imagePreview();

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    this.imagePreview.set(null);
  }

  createReply(): void {
    const content = this.replyContent().trim();
    const image = this.selectedImage();

    if (!content && !image) {
      this.replyError.set('Write a reply or select an image first.');
      return;
    }

    if (this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.replyError.set(null);

    this.commentsService
      .createReply(this.postId(), this.commentId(), content, image)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.replyCreated.emit(response.data.reply);

          this.replyContent.set('');
          this.selectedImage.set(null);
          this.clearImagePreview();
        },
        error: (error) => {
          this.replyError.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to create reply. Please try again.',
          );

          console.error('Failed to create reply:', error);
        },
      });
  }

  ngOnDestroy(): void {
    this.clearImagePreview();
  }
}
