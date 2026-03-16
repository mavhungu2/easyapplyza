export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  postedAt: Date;
  applyUrl?: string;
  type: 'full-time' | 'part-time' | 'contract' | 'remote';
}
