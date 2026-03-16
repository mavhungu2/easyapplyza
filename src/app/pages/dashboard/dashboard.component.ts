import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ApplicationService } from '../../core/services/application.service';
import { ProfileService } from '../../core/services/profile.service';
import { Application } from '../../core/models/application.model';
import { FREE_APPLICATIONS_PER_MONTH } from '../../core/constants/plans';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private auth = inject(AuthService);
  private applications = inject(ApplicationService);
  private profile = inject(ProfileService);

  user = this.auth.currentUser$;
  applicationsList = signal<Application[]>([]);
  loading = signal(true);
  profileComplete = signal(false);

  interviewsCount = computed(() =>
    this.applicationsList().filter((a) => a.status === 'interview' || a.status === 'offer').length
  );
  appliedThisMonth = computed(() =>
    this.applications.getApplicationsThisMonth(this.applicationsList())
  );
  applicationsLeft = computed(() =>
    Math.max(0, FREE_APPLICATIONS_PER_MONTH - this.appliedThisMonth())
  );

  async ngOnInit(): Promise<void> {
    const userId = this.auth.getCurrentUserId();
    if (userId) {
      try {
        const [apps, prof] = await Promise.all([
          this.applications.getApplications(userId),
          this.profile.getProfile(userId),
        ]);
        this.applicationsList.set(apps);
        this.profileComplete.set(prof?.onboardingComplete ?? false);
      } catch {
        // Firestore may not be configured yet
      } finally {
        this.loading.set(false);
      }
    }
  }

  async logout(): Promise<void> {
    await this.auth.logout();
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-ZA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  }
}
