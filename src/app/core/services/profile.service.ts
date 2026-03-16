import { Injectable, inject } from '@angular/core';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';

export type PlanType = 'free' | 'premium' | 'lifetime';

export interface UserProfile {
  displayName?: string;
  email: string;
  phone?: string;
  cvUrl?: string;
  cvText?: string;
  skills?: string[];
  experience?: string;
  education?: string;
  onboardingComplete: boolean;
  plan: PlanType;
  updatedAt: Date;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private firestore = inject(Firestore);

  async getProfile(userId: string): Promise<UserProfile | null> {
    const docRef = doc(this.firestore, 'Users', userId, 'profile', 'data');
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<UserProfile>;
    return { ...data, plan: (data.plan as PlanType) ?? 'free' } as UserProfile;
  }

  async saveProfile(userId: string, profile: Partial<UserProfile>): Promise<void> {
    const docRef = doc(this.firestore, 'Users', userId, 'profile', 'data');
    const existing = await this.getProfile(userId);
    const data: UserProfile = {
      displayName: profile.displayName ?? existing?.displayName ?? '',
      email: profile.email ?? existing?.email ?? '',
      phone: profile.phone ?? existing?.phone ?? '',
      cvUrl: profile.cvUrl ?? existing?.cvUrl ?? '',
      cvText: profile.cvText ?? existing?.cvText ?? '',
      skills: profile.skills ?? existing?.skills ?? [],
      experience: profile.experience ?? existing?.experience ?? '',
      education: profile.education ?? existing?.education ?? '',
      onboardingComplete: profile.onboardingComplete ?? existing?.onboardingComplete ?? false,
      plan: (profile.plan ?? existing?.plan ?? 'free') as PlanType,
      updatedAt: new Date(),
    };
    await setDoc(docRef, data);
  }
}
