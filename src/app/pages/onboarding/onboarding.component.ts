import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './onboarding.component.html',
  styleUrl: './onboarding.component.scss',
})
export class OnboardingComponent implements OnInit {
  private auth = inject(AuthService);
  private profile = inject(ProfileService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  errorMessage = '';
  loading = false;
  cvFile = signal<File | null>(null);
  cvPreview = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    displayName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
  });

  ngOnInit(): void {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.form.patchValue({
        displayName: user.displayName ?? '',
        email: user.email,
      });
    }
  }

  hasCv = computed(() => this.cvFile() !== null);

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.type.includes('word')) {
        this.errorMessage = 'Please upload a PDF or Word document.';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'File must be under 5MB.';
        return;
      }
      this.errorMessage = '';
      this.cvFile.set(file);
      this.cvPreview.set(file.name);
    }
  }

  removeCv(): void {
    this.cvFile.set(null);
    this.cvPreview.set(null);
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.loading) return;

    const userId = this.auth.getCurrentUserId();
    if (!userId) {
      this.router.navigate(['/sign-in']);
      return;
    }

    this.errorMessage = '';
    this.loading = true;

    try {
      const { displayName, email, phone } = this.form.getRawValue();
      const file = this.cvFile();

      // Extract text from CV - for now we store a placeholder; real parsing in Phase 2
      let cvText = '';
      if (file) {
        cvText = `[CV uploaded: ${file.name}]`;
        // TODO: Add PDF/DOCX text extraction
      }

      await this.profile.saveProfile(userId, {
        displayName,
        email,
        phone: phone || undefined,
        cvText: cvText || undefined,
        onboardingComplete: true,
        plan: 'free',
      });

      this.router.navigate(['/dashboard']);
    } catch (err) {
      this.errorMessage = 'Failed to save profile. Please try again.';
    } finally {
      this.loading = false;
    }
  }
}
