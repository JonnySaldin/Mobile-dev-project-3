import type { User, Home, Appliance, MaintenanceTask, ResourceArticle, ImagePlaceholder } from '@/types';
import { subDays, addDays, format } from 'date-fns';

export const placeholderImages: ImagePlaceholder[] = [
  {
    "id": "hero-1",
    "description": "A bright and modern living room.",
    "imageUrl": "https://picsum.photos/seed/hero1/600/400",
    "imageHint": "modern living room"
  },
  {
    "id": "home-1",
    "description": "A modern suburban house with a two-car garage.",
    "imageUrl": "https://picsum.photos/seed/home1/400/250",
    "imageHint": "suburban house"
  },
  {
    "id": "home-2",
    "description": "A cozy city apartment building exterior.",
    "imageUrl": "https://picsum.photos/seed/home2/400/250",
    "imageHint": "apartment building"
  },
  {
    "id": "appliance-1",
    "description": "A stainless steel refrigerator.",
    "imageUrl": "https://picsum.photos/seed/fridge/100/100",
    "imageHint": "refrigerator"
  },
  {
    "id": "appliance-2",
    "description": "A modern washing machine.",
    "imageUrl": "https://picsum.photos/seed/washer/100/100",
    "imageHint": "washing machine"
  },
  {
    "id": "appliance-3",
    "description": "A central air conditioning unit.",
    "imageUrl": "https://picsum.photos/seed/acunit/100/100",
    "imageHint": "air conditioner"
  },
  {
    "id": "resource-1",
    "description": "A person cleaning air filters.",
    "imageUrl": "https://picsum.photos/seed/resource1/300/200",
    "imageHint": "cleaning filter"
  },
  {
    "id": "resource-2",
    "description": "A set of tools for home repair.",
    "imageUrl": "https://picsum.photos/seed/resource2/300/200",
    "imageHint": "repair tools"
  },
  {
    "id": "resource-3",
    "description": "A person inspecting a water heater.",
    "imageUrl": "https://picsum.photos/seed/resource3/300/200",
    "imageHint": "water heater"
  },
  {
    "id": "resource-4",
    "description": "A lush green lawn.",
    "imageUrl": "https://picsum.photos/seed/resource4/300/200",
    "imageHint": "green lawn"
  }
];


export const users: User[] = [
  {
    id: 'user-1',
    email: 'jane.doe@example.com',
    name: 'Jane Doe',
    avatarUrl: 'https://i.pravatar.cc/150?u=user-1'
  }
];

export const homes: Home[] = [
  {
    id: 'home-1',
    userId: 'user-1',
    name: 'Primary Residence',
    address: '123 Maple Street, Anytown, USA',
    yearBuilt: 2005,
    squareFootage: 2400,
    imageUrl: placeholderImages.find(p => p.id === 'home-1')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'home-1')?.imageHint,
  },
  {
    id: 'home-2',
    userId: 'user-1',
    name: 'Downtown Condo',
    address: '456 Oak Avenue, Apt 5B, Anytown, USA',
    yearBuilt: 2018,
    squareFootage: 950,
    imageUrl: placeholderImages.find(p => p.id === 'home-2')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'home-2')?.imageHint,
  }
];

export const appliances: Appliance[] = [
  {
    id: 'app-1',
    homeId: 'home-1',
    name: 'Kitchen Refrigerator',
    type: 'Refrigerator',
    brand: 'Whirlpool',
    model: 'WRX735SDHZ',
    purchaseDate: '2021-05-20',
    warrantyExpiryDate: '2023-05-20',
    imageUrl: placeholderImages.find(p => p.id === 'appliance-1')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'appliance-1')?.imageHint,
  },
  {
    id: 'app-2',
    homeId: 'home-1',
    name: 'HVAC System',
    type: 'HVAC',
    brand: 'Trane',
    model: 'XL18i',
    purchaseDate: '2019-08-15',
    warrantyExpiryDate: '2029-08-15',
    imageUrl: placeholderImages.find(p => p.id === 'appliance-3')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'appliance-3')?.imageHint,
  },
  {
    id: 'app-3',
    homeId: 'home-2',
    name: 'Washer/Dryer Combo',
    type: 'Laundry',
    brand: 'LG',
    model: 'WM3998HBA',
    purchaseDate: '2022-01-10',
    warrantyExpiryDate: '2025-01-10',
    imageUrl: placeholderImages.find(p => p.id === 'appliance-2')?.imageUrl,
    imageHint: placeholderImages.find(p => p.id === 'appliance-2')?.imageHint,
  }
];

const today = new Date();
export const tasks: MaintenanceTask[] = [
  {
    id: 'task-1',
    homeId: 'home-1',
    applianceId: 'app-2',
    taskName: 'Replace HVAC Air Filter',
    taskDescription: 'Remove the old filter from the HVAC unit and replace it with a new one of the same size. Write the date on the new filter.',
    priority: 'High',
    dueDate: format(addDays(today, 7), 'yyyy-MM-dd'),
    completed: false,
    category: 'HVAC'
  },
  {
    id: 'task-2',
    homeId: 'home-1',
    taskName: 'Clean Gutters',
    taskDescription: 'Remove leaves and debris from all gutters and downspouts. Flush with water to ensure proper flow.',
    priority: 'Medium',
    dueDate: format(addDays(today, 14), 'yyyy-MM-dd'),
    completed: false,
    category: 'Exterior'
  },
  {
    id: 'task-3',
    homeId: 'home-1',
    applianceId: 'app-1',
    taskName: 'Clean Refrigerator Coils',
    taskDescription: 'Unplug the refrigerator and use a coil brush or vacuum to clean dust and debris from the condenser coils.',
    priority: 'Low',
    dueDate: format(addDays(today, 30), 'yyyy-MM-dd'),
    completed: false,
    category: 'Appliances'
  },
  {
    id: 'task-4',
    homeId: 'home-2',
    taskName: 'Test Smoke Detectors',
    taskDescription: 'Press the test button on all smoke and carbon monoxide detectors to ensure they are functioning correctly. Replace batteries if needed.',
    priority: 'High',
    dueDate: format(addDays(today, 3), 'yyyy-MM-dd'),
    completed: true,
    category: 'Safety'
  },
  {
    id: 'task-5',
    homeId: 'home-1',
    taskName: 'Inspect Fire Extinguishers',
    taskDescription: 'Check the pressure gauge on all fire extinguishers and look for any visible damage. Ensure they are easily accessible.',
    priority: 'Medium',
    dueDate: format(subDays(today, 5), 'yyyy-MM-dd'),
    completed: false,
    category: 'Safety'
  }
];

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
