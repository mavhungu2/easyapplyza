export interface Application {
  id: string;
  jobTitle: string;
  company: string;
  location?: string;
  status: 'applied' | 'interview' | 'offer' | 'rejected';
  appliedAt: Date;
  jobUrl?: string;
}
