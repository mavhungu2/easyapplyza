import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { QueueService, QueuedJob } from '../../core/services/queue.service';
import { ApplicationService } from '../../core/services/application.service';
import { CvTailorService } from '../../core/services/cv-tailor.service';
import { PlanService } from '../../core/services/plan.service';
import { JobService } from '../../core/services/job.service';

@Component({
  selector: 'app-queue',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  templateUrl: './queue.component.html',
  styleUrl: './queue.component.scss',
})
export class QueueComponent implements OnInit {
  auth = inject(AuthService);
  queue = inject(QueueService);
  applications = inject(ApplicationService);
  cvTailor = inject(CvTailorService);
  plan = inject(PlanService);
  jobService = inject(JobService);

  queuedJobs = signal<QueuedJob[]>([]);
  loading = signal(true);
  applying = signal(false);
  applyProgress = signal({ current: 0, total: 0 });
  canApply = signal(true);

  async ngOnInit(): Promise<void> {
    await this.loadQueue();
  }

  async loadQueue(): Promise<void> {
    const userId = this.auth.getCurrentUserId();
    if (!userId) return;

    this.loading.set(true);
    try {
      const [jobs, { allowed }] = await Promise.all([
        this.queue.getQueue(userId),
        this.plan.canApply(),
      ]);
      this.queuedJobs.set(jobs);
      this.canApply.set(allowed);
    } finally {
      this.loading.set(false);
    }
  }

  async removeFromQueue(jobId: string): Promise<void> {
    const userId = this.auth.getCurrentUserId();
    if (!userId) return;

    await this.queue.removeFromQueue(userId, jobId);
    this.queuedJobs.update((list) => list.filter((q) => q.job.id !== jobId));
  }

  async applyToAll(): Promise<void> {
    const userId = this.auth.getCurrentUserId();
    const jobs = this.queuedJobs();
    if (!userId || jobs.length === 0) return;

    const { allowed } = await this.plan.canApply();
    if (!allowed) return;

    this.applying.set(true);
    this.applyProgress.set({ current: 0, total: jobs.length });

    let applied = 0;
    for (const { job } of jobs) {
      try {
        const { cv, coverLetter } = await this.cvTailor.generate(job.description);
        await this.applications.addApplication(userId, {
          jobTitle: job.title,
          company: job.company,
          location: job.location,
          status: 'applied',
          jobUrl: job.applyUrl,
        });
        await this.queue.removeFromQueue(userId, job.id);
        if (job.applyUrl) window.open(job.applyUrl, '_blank');
        applied++;
      } catch {
        // Continue with next
      }
      this.applyProgress.set({ current: applied, total: jobs.length });
    }

    this.queuedJobs.set(await this.queue.getQueue(userId));
    this.applying.set(false);
  }

  formatSalary(min?: number, max?: number): string {
    return this.jobService.formatSalary(min, max);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
  }
}
