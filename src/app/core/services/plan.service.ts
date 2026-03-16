import { Injectable, inject } from '@angular/core';
import { ProfileService, PlanType } from './profile.service';
import { AuthService } from './auth.service';
import { ApplicationService } from './application.service';
import { FREE_APPLICATIONS_PER_MONTH } from '../constants/plans';

@Injectable({ providedIn: 'root' })
export class PlanService {
  private auth = inject(AuthService);
  private profile = inject(ProfileService);
  private applications = inject(ApplicationService);

  async canApply(): Promise<{ allowed: boolean; remaining: number; plan: PlanType }> {
    const userId = this.auth.getCurrentUserId();
    if (!userId) return { allowed: false, remaining: 0, plan: 'free' };

    const [profile, apps] = await Promise.all([
      this.profile.getProfile(userId),
      this.applications.getApplications(userId),
    ]);

    const plan = profile?.plan ?? 'free';
    const appliedThisMonth = this.applications.getApplicationsThisMonth(apps);

    if (plan === 'premium' || plan === 'lifetime') {
      return { allowed: true, remaining: -1, plan };
    }

    const remaining = Math.max(0, FREE_APPLICATIONS_PER_MONTH - appliedThisMonth);
    return { allowed: remaining > 0, remaining, plan };
  }

  async getPlan(): Promise<PlanType> {
    const userId = this.auth.getCurrentUserId();
    if (!userId) return 'free';
    const profile = await this.profile.getProfile(userId);
    return profile?.plan ?? 'free';
  }
}
