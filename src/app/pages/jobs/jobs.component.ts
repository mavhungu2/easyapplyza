import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { JobService } from '../../core/services/job.service';
import { ApplicationService } from '../../core/services/application.service';
import { CvTailorService } from '../../core/services/cv-tailor.service';
import { QueueService } from '../../core/services/queue.service';
import { PlanService } from '../../core/services/plan.service';
import { Job } from '../../core/models/job.model';
import { FREE_APPLICATIONS_PER_MONTH } from '../../core/constants/plans';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [RouterLink, FormsModule, AsyncPipe],
  templateUrl: './jobs.component.html',
  styleUrl: './jobs.component.scss',
})
export class JobsComponent implements OnInit {
  auth = inject(AuthService);
  jobService = inject(JobService);
  applications = inject(ApplicationService);
  cvTailor = inject(CvTailorService);
  queue = inject(QueueService);
  plan = inject(PlanService);

  search = signal('');
  locationFilter = signal('');
  typeFilter = signal('');

  jobs = computed(() =>
    this.jobService.getJobs({
      search: this.search() || undefined,
      location: this.locationFilter() || undefined,
      type: this.typeFilter() || undefined,
    })
  );

  applyModalJob = signal<Job | null>(null);
  applyLoading = signal(false);
  applyCv = signal('');
  applyLetter = signal('');
  applyError = signal('');
  planStatus = signal<{ allowed: boolean; remaining: number }>({ allowed: true, remaining: 3 });
  queueCount = signal(0);
  inQueue = signal<Set<string>>(new Set());

  readonly FREE_APPLICATIONS = FREE_APPLICATIONS_PER_MONTH;

  async ngOnInit(): Promise<void> {
    await this.refreshPlanAndQueue();
  }

  async refreshPlanAndQueue(): Promise<void> {
    const userId = this.auth.getCurrentUserId();
    if (!userId) return;

    const [planResult, queued] = await Promise.all([
      this.plan.canApply(),
      this.queue.getQueue(userId),
    ]);
    this.planStatus.set({ allowed: planResult.allowed, remaining: planResult.remaining });
    this.queueCount.set(queued.length);
    this.inQueue.set(new Set(queued.map((q) => q.job.id)));
  }

  canApply(): boolean {
    return this.planStatus().allowed;
  }

  isInQueue(jobId: string): boolean {
    return this.inQueue().has(jobId);
  }

  async addToQueue(job: Job): Promise<void> {
    const userId = this.auth.getCurrentUserId();
    if (!userId) return;

    await this.queue.addToQueue(userId, job);
    this.inQueue.update((s) => new Set([...s, job.id]));
    this.queueCount.update((n) => n + 1);
  }

  async removeFromQueue(jobId: string): Promise<void> {
    const userId = this.auth.getCurrentUserId();
    if (!userId) return;

    await this.queue.removeFromQueue(userId, jobId);
    this.inQueue.update((s) => {
      const next = new Set(s);
      next.delete(jobId);
      return next;
    });
    this.queueCount.update((n) => Math.max(0, n - 1));
  }

  async openApplyModal(job: Job): Promise<void> {
    if (!this.canApply()) {
      this.applyError.set(`You've used all ${FREE_APPLICATIONS_PER_MONTH} free applications this month. Upgrade to Premium for unlimited.`);
      return;
    }

    this.applyModalJob.set(job);
    this.applyError.set('');
    this.applyLoading.set(true);

    try {
      const { cv, coverLetter } = await this.cvTailor.generate(job.description);
      this.applyCv.set(cv);
      this.applyLetter.set(coverLetter);
    } catch {
      this.applyError.set('Failed to generate tailored CV.');
    } finally {
      this.applyLoading.set(false);
    }
  }

  closeApplyModal(): void {
    this.applyModalJob.set(null);
    this.applyError.set('');
  }

  async confirmApply(): Promise<void> {
    const job = this.applyModalJob();
    const userId = this.auth.getCurrentUserId();
    if (!job || !userId) return;

    this.applyLoading.set(true);
    this.applyError.set('');

    try {
      await this.applications.addApplication(userId, {
        jobTitle: job.title,
        company: job.company,
        location: job.location,
        status: 'applied',
        jobUrl: job.applyUrl,
      });

      await this.refreshPlanAndQueue();

      if (job.applyUrl) {
        window.open(job.applyUrl, '_blank');
      }

      this.closeApplyModal();
    } catch {
      this.applyError.set('Failed to save application.');
    } finally {
      this.applyLoading.set(false);
    }
  }

  formatSalary(min?: number, max?: number): string {
    return this.jobService.formatSalary(min, max);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-ZA', {
      day: 'numeric',
      month: 'short',
    }).format(date);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
  }
}
