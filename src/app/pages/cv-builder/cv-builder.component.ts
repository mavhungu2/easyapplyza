import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { CvTailorService } from '../../core/services/cv-tailor.service';

@Component({
  selector: 'app-cv-builder',
  standalone: true,
  imports: [RouterLink, FormsModule, AsyncPipe],
  templateUrl: './cv-builder.component.html',
  styleUrl: './cv-builder.component.scss',
})
export class CvBuilderComponent {
  auth = inject(AuthService);
  private cvTailor = inject(CvTailorService);

  jobDescription = '';
  loading = signal(false);
  generated = signal(false);
  tailoredCv = signal('');
  coverLetter = signal('');
  errorMessage = signal('');

  async generate(): Promise<void> {
    if (!this.jobDescription.trim()) {
      this.errorMessage.set('Please paste a job description.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    try {
      const { cv, coverLetter } = await this.cvTailor.generate(this.jobDescription);
      this.tailoredCv.set(cv);
      this.coverLetter.set(coverLetter);
      this.generated.set(true);
    } catch {
      this.errorMessage.set('Failed to generate. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }

  downloadCv(): void {
    const cv = this.tailoredCv();
    const blob = new Blob([cv], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tailored-cv.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  downloadLetter(): void {
    const letter = this.coverLetter();
    const blob = new Blob([letter], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cover-letter.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  reset(): void {
    this.generated.set(false);
    this.tailoredCv.set('');
    this.coverLetter.set('');
  }

  async logout(): Promise<void> {
    await this.auth.logout();
  }
}
