import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'sign-in', loadComponent: () => import('./pages/auth/sign-in/sign-in.component').then(m => m.SignInComponent), canActivate: [guestGuard] },
  { path: 'sign-up', loadComponent: () => import('./pages/auth/sign-up/sign-up.component').then(m => m.SignUpComponent), canActivate: [guestGuard] },
  { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [authGuard] },
  { path: 'onboarding', loadComponent: () => import('./pages/onboarding/onboarding.component').then(m => m.OnboardingComponent), canActivate: [authGuard] },
  { path: 'cv-builder', loadComponent: () => import('./pages/cv-builder/cv-builder.component').then(m => m.CvBuilderComponent), canActivate: [authGuard] },
  { path: 'jobs', loadComponent: () => import('./pages/jobs/jobs.component').then(m => m.JobsComponent), canActivate: [authGuard] },
  { path: 'queue', loadComponent: () => import('./pages/queue/queue.component').then(m => m.QueueComponent), canActivate: [authGuard] },
  { path: 'pricing', loadComponent: () => import('./pages/pricing/pricing.component').then(m => m.PricingComponent), canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
