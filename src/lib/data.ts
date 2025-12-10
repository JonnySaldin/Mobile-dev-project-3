
import type { User, Home, Appliance, MaintenanceTask, ResourceArticle } from '@/types';
import { subDays, addDays, format } from 'date-fns';
import { placeholderImages as imagePlaceholders } from './placeholder-images.json';

const placeholderImages = imagePlaceholders;

// This mock data is now only used for fallback or components not yet migrated.
// Most components should fetch data from Firestore.

export const users: User[] = [
  {
    id: 'user-1',
    email: 'jane.doe@example.com',
    displayName: 'Jane Doe',
    photoURL: 'https://i.pravatar.cc/150?u=user-1'
  }
];

export const homes: Home[] = [];
export const appliances: Appliance[] = [];
export const tasks: MaintenanceTask[] = [];


export const articles: ResourceArticle[] = [
  {
    id: 'article-1',
    title: 'How to Change Your HVAC Filter',
    summary: 'A step-by-step guide to replacing the air filter in your central heating and cooling system.',
    content: '...',
    category: 'HVAC',
    imageUrl: placeholderImages.find(p => p.id === 'resource-1')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'resource-1')?.imageHint,
  },
  {
    id: 'article-2',
    title: 'The Ultimate Home Maintenance Checklist',
    summary: 'A comprehensive checklist for seasonal home maintenance tasks to keep your house in top condition.',
    content: '...',
    category: 'General',
    imageUrl: placeholderImages.find(p => p.id === 'resource-2')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'resource-2')?.imageHint,
  },
  {
    id: 'article-3',
    title: 'Water Heater Maintenance 101',
    summary: 'Learn how to extend the life of your water heater by performing simple, regular maintenance.',
    content: '...',
    category: 'Plumbing',
    imageUrl: placeholderImages.find(p => p.id === 'resource-3')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'resource-3')?.imageHint,
  },
  {
    id: 'article-4',
    title: 'Beginner\'s Guide to Lawn Care',
    summary: 'Everything you need to know to get a healthy, lush green lawn this season.',
    content: '...',
    category: 'Exterior',
    imageUrl: placeholderImages.find(p => p.id === 'resource-4')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'resource-4')?.imageHint,
  },
];
