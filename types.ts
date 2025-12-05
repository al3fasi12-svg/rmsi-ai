
export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
        reviewSnippets?: {
            snippet: string;
        }[]
    }
  };
}

export type Role = 'admin' | 'user';

export interface BankDetails {
  bankName: string;
  accountHolder: string;
  iban: string;
  swift?: string;
  lastPayout?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role; // Added Role
  avatar?: string;
  plan?: 'Free' | 'Pro' | 'Enterprise';
  apiKey?: string;
  billing?: {
    cards: CreditCard[];
    invoices: Invoice[];
  };
  bankDetails?: BankDetails; // Added for Owner
  config?: {
    enabledModels: string[];
    features: string[];
  }
}

export interface CreditCard {
  id: string;
  last4: string;
  brand: string;
  expMonth: number;
  expYear: number;
}

export interface Invoice {
  id: string;
  date: number;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  item: string;
  userEmail?: string; // For Admin view
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  hasCode?: boolean;
  codeSnippet?: string;
  image?: string;
  video?: string;
  audio?: string;
  groundingChunks?: GroundingChunk[];
  isThinking?: boolean;
  isFavorite?: boolean;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  createdAt: number;
  messages: Message[];
  previewCode?: string;
  previewLanguage?: string;
}

export enum ViewMode {
  CHAT = 'CHAT',
  PREVIEW = 'PREVIEW',
  CODE = 'CODE',
  ADMIN = 'ADMIN'
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
export type ImageSize = "1K" | "2K" | "4K";
