import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { PlanService } from '../../core/services/plan.service';
import { PlanType } from '../../core/services/profile.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.scss',
})
export class PricingComponent implements OnInit {
  auth = inject(AuthService);
  plan = inject(PlanService);

  currentPlan = signal<PlanType>('free');

  async ngOnInit(): Promise<void> {
    this.currentPlan.set(await this.plan.getPlan());
  }

  async upgrade(plan: 'premium' | 'lifetime'): Promise<void> {
    // TODO: Integrate Stripe or Paystack checkout
    // For now, open mailto for manual upgrade
    const subject = encodeURIComponent(`EasyApplyZA ${plan} upgrade`);
    const body = encodeURIComponent(`I'd like to upgrade to ${plan}.\n\nEmail: ${this.auth.getCurrentUser()?.email ?? ''}`);
    window.location.href = `mailto:${environment.contactEmail}?subject=${subject}&body=${body}`;
  }

  async logout(): Promise<void> {
    await this.auth.logout();
  }
}
