import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  getDocs,
} from '@angular/fire/firestore';
import { Application } from '../models/application.model';

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private firestore = inject(Firestore);

  async getApplications(userId: string): Promise<Application[]> {
    const appsRef = collection(this.firestore, 'Users', userId, 'Applications');
    const snap = await getDocs(appsRef);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          appliedAt: (data['appliedAt'] as { toDate?: () => Date })?.toDate?.() ?? new Date(),
        } as Application;
      })
      .sort((a, b) => b.appliedAt.getTime() - a.appliedAt.getTime())
      .slice(0, 10);
  }

  async getApplicationsCount(userId: string): Promise<number> {
    const appsRef = collection(this.firestore, 'Users', userId, 'Applications');
    const snap = await getDocs(appsRef);
    return snap.size;
  }

  getApplicationsThisMonth(applications: Application[]): number {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return applications.filter((a) => a.appliedAt >= startOfMonth).length;
  }

  async addApplication(userId: string, app: Omit<Application, 'id' | 'appliedAt'>): Promise<string> {
    const appsRef = collection(this.firestore, 'Users', userId, 'Applications');
    const docRef = await addDoc(appsRef, {
      jobTitle: app.jobTitle,
      company: app.company,
      location: app.location,
      status: app.status,
      jobUrl: app.jobUrl,
      appliedAt: new Date(),
    });
    return docRef.id;
  }
}
