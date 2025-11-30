
export interface ItineraryItem {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  title: string;
  category: string;
  location: string;
  photos?: string[]; // Base64 strings
}

export interface ExpenseItem {
  id: string;
  date: string;
  amount: number; // Stored in TWD usually
  currency: 'TWD' | 'USD';
  category: string;
  note: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export enum AppTab {
  ITINERARY = 'ITINERARY',
  FINANCE = 'FINANCE',
  PREP = 'PREP',
}

export interface WeatherInfo {
  temp: number;
  condition: string;
}

export type Language = 'en' | 'zh';

// Helper to generate dates
export const TRIP_START = '2024-12-25';
export const TRIP_END = '2025-01-14';
