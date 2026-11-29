import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../auth/services/auth.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css',
})
export class ChangePasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  readonly isSubmitting = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly showCurrentPassword = signal(false);
  readonly showNewPassword = signal(false);

  readonly passwordForm = this.fb.group({
    password: ['', [Validators.required]],

    newPassword: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/[A-Z]/),
        Validators.pattern(/[a-z]/),
        Validators.pattern(/[0-9]/),
        Validators.pattern(/[^A-Za-z0-9]/),
      ],
    ],
  });

  get currentPassword() {
    return this.passwordForm.controls.password;
  }

  get newPassword() {
    return this.passwordForm.controls.newPassword;
  }

  toggleCurrentPasswordVisibility(): void {
    this.showCurrentPassword.update((value) => !value);
  }

  toggleNewPasswordVisibility(): void {
    this.showNewPassword.update((value) => !value);
  }

  submit(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    if (this.isSubmitting()) return;

    const { password, newPassword } = this.passwordForm.getRawValue();

    if (!password || !newPassword) return;

    this.isSubmitting.set(true);

    this.authService
      .changePassword({ password, newPassword })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.successMessage.set(response.message);
          this.passwordForm.reset();
        },
        error: (error) => {
          this.errorMessage.set(
            this.authService.changePasswordError() ||
            error?.error?.message ||
            'Unable to change password. Please try again.'
          );
        },
      });
  }
}
