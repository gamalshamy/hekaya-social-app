import { Component, inject, OnInit, signal } from '@angular/core';
import { ProfileService } from '../../services/profile.service';
import { ProfileUser } from '../../models/profile.interface';
import { finalize } from 'rxjs';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../auth/services/auth.service';
import { RouterLink } from '@angular/router';
import { MyPostsComponent } from '../../../main/components/my-posts/my-posts.component';
import { BookmarksComponent } from '../../components/bookmarks/bookmarks.component';
import { FollowSuggestionsComponent } from '../../../users/pages/follow-suggestions/follow-suggestions.component';

@Component({
  selector: 'app-my-profile',
  imports: [DatePipe, RouterLink, MyPostsComponent, BookmarksComponent, FollowSuggestionsComponent],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.css',
})
export class MyProfileComponent implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly authService = inject(AuthService);

  readonly profile = signal<ProfileUser | null>(null);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  readonly selectedPhoto = signal<File | null>(null);
  readonly photoPreview = signal<string | null>(null);
  readonly isUploadingPhoto = signal(false);
  readonly photoUploadError = signal<string | null>(null);

  readonly activeTab = signal<'posts' | 'saved' | 'follow'>('posts');

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.profileService
      .getMyProfile()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.profile.set(response.data.user);
        },
        error: (error) => {
          this.error.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Unable to load your profile. Please try again.'
          );
        },
      });
  }

  retry(): void {
    this.loadProfile();
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.photoUploadError.set('Please select a valid image.');
      input.value = '';
      return;
    }

    this.photoUploadError.set(null);

    const previousPreview = this.photoPreview();

    if (previousPreview) {
      URL.revokeObjectURL(previousPreview);
    }

    this.selectedPhoto.set(file);
    this.photoPreview.set(URL.createObjectURL(file));
  }

  cancelPhotoSelection(): void {
    const preview = this.photoPreview();

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    this.selectedPhoto.set(null);
    this.photoPreview.set(null);
    this.photoUploadError.set(null);
  }

  uploadProfilePhoto(): void {
    const photo = this.selectedPhoto();

    if (!photo || this.isUploadingPhoto()) return;

    this.isUploadingPhoto.set(true);
    this.photoUploadError.set(null);

    this.profileService
      .uploadProfilePhoto(photo)
      .pipe(finalize(() => this.isUploadingPhoto.set(false)))
      .subscribe({
        next: (response) => {
          const newPhoto = response.data.photo;

          this.profile.update((current) =>
            current ? { ...current, photo: newPhoto } : current
          );

          this.authService.updateCurrentUserPhoto(newPhoto);

          this.cancelPhotoSelection();
        },
        error: (error) => {
          this.photoUploadError.set(
            error?.error?.message ||
            error?.error?.errors ||
            'Failed to upload profile photo. Please try again.'
          );
        },
      });
  }

  changeTab(tab: 'posts' | 'saved' | 'follow'): void {
    this.activeTab.set(tab);
  }
}
