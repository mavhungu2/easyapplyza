import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.scss',
})
export class SignUpComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  errorMessage = '';
  loading = false;

  form = this.fb.nonNullable.group({
    displayName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.loading) return;

    this.errorMessage = '';
    this.loading = true;

    const { displayName, email, password } = this.form.getRawValue();
    const result = await this.auth.signUp(email, password, displayName || undefined);

    this.loading = false;

    if (result.success) {
      this.router.navigate(['/onboarding']);
    } else {
      this.errorMessage = result.error ?? 'Sign up failed.';
    }
  }
}
