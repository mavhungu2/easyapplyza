import { Injectable } from '@angular/core';
import { Job } from '../models/job.model';

const MOCK_JOBS: Omit<Job, 'postedAt'>[] = [
  {
    id: '1',
    title: 'Senior Software Engineer',
    company: 'Naspers',
    location: 'Cape Town',
    salaryMin: 800000,
    salaryMax: 1200000,
    description: 'Build scalable systems for our portfolio companies. Requirements: 5+ years experience, React/Node, cloud (AWS/GCP).',
    applyUrl: 'https://www.naspers.com/careers',
    type: 'full-time',
  },
  {
    id: '2',
    title: 'Product Manager',
    company: 'Takealot',
    location: 'Cape Town',
    salaryMin: 700000,
    salaryMax: 950000,
    description: 'Drive product strategy for South Africa\'s leading e-commerce platform. Experience with agile, data-driven decisions.',
    applyUrl: 'https://www.takealot.com/careers',
    type: 'full-time',
  },
  {
    id: '3',
    title: 'Data Scientist',
    company: 'Vodacom',
    location: 'Midrand',
    salaryMin: 650000,
    salaryMax: 900000,
    description: 'Analyse customer data to drive insights. Python, SQL, ML models. Telecom experience a plus.',
    applyUrl: 'https://www.vodacom.co.za/careers',
    type: 'full-time',
  },
  {
    id: '4',
    title: 'Full Stack Developer',
    company: 'Discovery',
    location: 'Sandton',
    salaryMin: 600000,
    salaryMax: 850000,
    description: 'Build health and wellness platforms. Angular, .NET, Azure. Passion for health tech.',
    applyUrl: 'https://www.discovery.co.za/careers',
    type: 'full-time',
  },
  {
    id: '5',
    title: 'Frontend Engineer',
    company: 'MTN',
    location: 'Johannesburg',
    salaryMin: 550000,
    salaryMax: 800000,
    description: 'Create seamless mobile and web experiences. React, TypeScript, responsive design.',
    applyUrl: 'https://www.mtn.com/careers',
    type: 'full-time',
  },
  {
    id: '6',
    title: 'DevOps Engineer',
    company: 'Capitec',
    location: 'Stellenbosch',
    salaryMin: 700000,
    salaryMax: 1000000,
    description: 'Manage cloud infrastructure for banking systems. AWS, Kubernetes, CI/CD.',
    applyUrl: 'https://www.capitecbank.co.za/careers',
    type: 'full-time',
  },
  {
    id: '7',
    title: 'UX Designer',
    company: 'Standard Bank',
    location: 'Johannesburg',
    salaryMin: 500000,
    salaryMax: 750000,
    description: 'Design digital banking experiences. Figma, user research, accessibility.',
    applyUrl: 'https://www.standardbank.co.za/careers',
    type: 'full-time',
  },
  {
    id: '8',
    title: 'Backend Developer',
    company: 'Investec',
    location: 'Sandton',
    salaryMin: 650000,
    salaryMax: 950000,
    description: 'Build financial services APIs. Java/Kotlin, microservices, event-driven architecture.',
    applyUrl: 'https://www.investec.com/careers',
    type: 'full-time',
  },
  {
    id: '9',
    title: 'Software Engineer (Remote)',
    company: 'OfferZen',
    location: 'Remote',
    salaryMin: 600000,
    salaryMax: 900000,
    description: 'Work remotely for top SA and international companies. Flexible, async-first culture.',
    applyUrl: 'https://www.offerzen.com',
    type: 'remote',
  },
  {
    id: '10',
    title: 'Junior Developer',
    company: 'Entersekt',
    location: 'Cape Town',
    salaryMin: 350000,
    salaryMax: 500000,
    description: 'Kickstart your career in fintech. 1-2 years experience, eagerness to learn.',
    applyUrl: 'https://www.entersekt.com/careers',
    type: 'full-time',
  },
];

@Injectable({ providedIn: 'root' })
export class JobService {
  private jobs: Job[] = MOCK_JOBS.map((j) => ({
    ...j,
    postedAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
  }));

  getJobs(filters?: { search?: string; location?: string; type?: string }): Job[] {
    let result = [...this.jobs];

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q)
      );
    }
    if (filters?.location) {
      const loc = filters.location.toLowerCase();
      result = result.filter((j) => j.location.toLowerCase().includes(loc));
    }
    if (filters?.type) {
      result = result.filter((j) => j.type === filters.type);
    }

    return result.sort((a, b) => b.postedAt.getTime() - a.postedAt.getTime());
  }

  getJobById(id: string): Job | undefined {
    return this.jobs.find((j) => j.id === id);
  }

  formatSalary(min?: number, max?: number): string {
    if (!min && !max) return 'Not specified';
    if (min && !max) return `R${(min / 1000).toFixed(0)}k+`;
    if (!min && max) return `Up to R${(max / 1000).toFixed(0)}k`;
    return `R${(min! / 1000).toFixed(0)}k - R${(max! / 1000).toFixed(0)}k`;
  }
}
