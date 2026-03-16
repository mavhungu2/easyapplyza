import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, setDoc, getDocs, deleteDoc } from '@angular/fire/firestore';
import { Job } from '../models/job.model';

export interface QueuedJob {
  jobId: string;
  job: Job;
  addedAt: Date;
}

@Injectable({ providedIn: 'root' })
export class QueueService {
  private firestore = inject(Firestore);

  async getQueue(userId: string): Promise<QueuedJob[]> {
    const queueRef = collection(this.firestore, 'Users', userId, 'Queue');
    const snap = await getDocs(queueRef);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const rawJob = data['job'] as Job & { postedAt?: { toDate?: () => Date } };
        const job: Job = {
          ...rawJob,
          postedAt: rawJob?.postedAt && typeof rawJob.postedAt === 'object' && 'toDate' in rawJob.postedAt
            ? rawJob.postedAt.toDate!()
            : new Date(),
        };
        return {
          jobId: d.id,
          job,
          addedAt: (data['addedAt'] as { toDate?: () => Date })?.toDate?.() ?? new Date(),
        } as QueuedJob;
      })
      .sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime());
  }

  async addToQueue(userId: string, job: Job): Promise<void> {
    const docRef = doc(this.firestore, 'Users', userId, 'Queue', job.id);
    await setDoc(docRef, {
      job: { ...job, postedAt: job.postedAt },
      addedAt: new Date(),
    });
  }

  async removeFromQueue(userId: string, jobId: string): Promise<void> {
    const docRef = doc(this.firestore, 'Users', userId, 'Queue', jobId);
    await deleteDoc(docRef);
  }

  async isInQueue(userId: string, jobId: string): Promise<boolean> {
    const queue = await this.getQueue(userId);
    return queue.some((q) => q.job.id === jobId);
  }
}
