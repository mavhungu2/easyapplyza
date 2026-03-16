import { Component, inject } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss',
})
export class SignInComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);

  errorMessage = '';
  loading = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.loading) return;

    this.errorMessage = '';
    this.loading = true;

    const { email, password } = this.form.getRawValue();
    const result = await this.auth.signIn(email, password);

    this.loading = false;

    if (result.success) {
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] ?? '/dashboard';
      this.router.navigateByUrl(returnUrl);
    } else {
      this.errorMessage = result.error ?? 'Sign in failed.';
    }
  }
}
