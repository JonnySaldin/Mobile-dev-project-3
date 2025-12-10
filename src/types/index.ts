
export interface User {
  id: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
}

export interface Home {
  id: string;
  userId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  yearBuilt: number;
  squareFootage: number;
  imageUrl?: string;
  imageHint?: string;
}

export interface Appliance {
  id:string;
  homeId: string;
  name: string;
  type: string;
  brand: string;
  model: string;
  purchaseDate: string; 
  warrantyExpiryDate?: string;
  imageUrl?: string;
  imageHint?: string;
}

export interface MaintenanceTask {
  id: string;
  homeId: string;
  userId: string;
  applianceId?: string;
  taskName: string;
  taskDescription: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  completed: boolean;
  category: string;
}

export interface ResourceArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  imageUrl?: string;
  imageHint?: string;
}

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};
