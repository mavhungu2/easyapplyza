import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { ProfileService } from './profile.service';

@Injectable({ providedIn: 'root' })
export class CvTailorService {
  private auth = inject(AuthService);
  private profile = inject(ProfileService);

  async generate(jobDescription: string): Promise<{ cv: string; coverLetter: string }> {
    const userId = this.auth.getCurrentUserId();
    const profile = userId ? await this.profile.getProfile(userId) : null;
    const name =
      profile?.displayName ?? this.auth.getCurrentUser()?.email?.split('@')[0] ?? 'Candidate';

    const cv = this.mockTailorCv(name, profile, jobDescription);
    const letter = this.mockCoverLetter(name, jobDescription);
    return { cv, coverLetter: letter };
  }

  private mockTailorCv(name: string, profile: unknown, jobDesc: string): string {
    const p = profile as { skills?: string[]; experience?: string; education?: string } | null;
    const skills = p?.skills?.join(', ') || 'Adaptable, team player, problem solver';
    const experience = p?.experience || 'Relevant professional experience';
    const education = p?.education || 'Relevant qualification';

    const words = jobDesc.toLowerCase().match(/\b[a-z]{4,}\b/g) ?? [];
    const keywords = [...new Set(words)].slice(0, 8).join(', ');

    return `${name.toUpperCase()}
PROFESSIONAL SUMMARY
---
Results-driven professional with ${skills}. ${experience}. ${education}.

KEY SKILLS
---
${keywords}

EXPERIENCE
---
${experience}

EDUCATION
---
${education}

---
Tailored for this role.`;
  }

  private mockCoverLetter(name: string, jobDesc: string): string {
    const firstLine = jobDesc.split('\n')[0]?.slice(0, 80) || 'this position';
    return `Dear Hiring Manager,

I am writing to express my interest in ${firstLine}.

Having reviewed the job requirements, I am confident that my skills and experience align well with what you are looking for. I am excited about the opportunity to contribute to your team and would welcome the chance to discuss how I can add value.

Thank you for considering my application. I look forward to hearing from you.

Kind regards,
${name}`;
  }
}
