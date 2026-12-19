
/**
 * DATA STRUCTURES & DOCUMENTATION
 */

// --- Content Types ---

export interface Service {
  id: string;
  title: string;
  slug?: string;
  category: string;
  description: string;
  fullDescription?: string;
  scope?: string[];
  deliverables?: string[];
  priceStart?: string;
  icon: string;
  image?: string;
  isActive?: boolean;
  order?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string; // SEO Friendly URL part
  sku: string;
  category: string;
  description: string; // Rich text placeholder
  regularPrice: number;
  promoPrice?: number; // Optional discounted price
  stock: number;
  images: string[]; // Multiple images
  specifications: ProductSpec[];
  seo: {
    title: string;
    description: string;
  };
  status: 'published' | 'draft' | 'hidden';
  featured?: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  date: string;
  author: string;
  category: string;
  tags: string[];
  imageUrl?: string;
  status?: 'draft' | 'published';
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  hours: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  created_at: string;
  status: 'new' | 'read' | 'replied' | 'archived';
}

export interface HomepageSectionVisibility {
  hero: boolean;
  problemSolution: boolean;
  capabilities: boolean;
  process: boolean;
  services: boolean;
  products: boolean;
  whyUs: boolean;
  blog: boolean;
  cta: boolean;
}

// New: Style configuration for sections
export interface SectionStyle {
  variant: 'default' | 'alternate' | 'dark' | 'brand';
  align?: 'left' | 'center' | 'right';
  padding?: 'normal' | 'compact' | 'loose';
}

export interface SiteContent {
  brandName?: string;
  brandTagline?: string;
  heroBadge?: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta?: string;
  heroSecondaryCta?: string;
  heroStatGrowthLabel?: string;
  heroStatGrowthValue?: string;
  heroStatStatusLabel?: string;
  heroStatStatusValue?: string;
  footerText?: string;
  footerCopyright?: string;
  metaTitle?: string;
  metaDescription?: string;
  problemsList: string; 
  solutionsList: string;
  capabilitiesList: string;
  processSteps: string;
  whyUsPoints: string;
  finalCtaTitle: string;
  finalCtaSubtitle: string;
  aboutText: string;
  vision: string;
  mission: string;
  coreValuesList: string;
  positioningStatement: string;
  contactInfo: ContactInfo;
  sectionVisibility: HomepageSectionVisibility;
  // NEW: Dynamic Ordering & Styling
  sectionOrder: (keyof HomepageSectionVisibility)[]; 
  sectionStyles: Record<string, SectionStyle>;
}

// --- System Types ---

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'writer' | 'contributor';
  phone?: string;
  password?: string; // Added for local mock management
  isActive?: boolean;
}

export interface SmtpConfig {
  host: string;
  port: string;
  user: string;
  pass: string;
  fromEmail: string;
  isEnabled: boolean;
}

export interface PaymentGatewayConfig {
  provider: 'manual' | 'midtrans' | 'xendit';
  apiKey?: string; // Placeholder for API integration
  merchantId?: string;
  isSandbox: boolean;
}

export interface UserOrder {
  id: string;
  date: string;
  item: string;
  type: 'service' | 'product';
  status: 'pending' | 'paid' | 'processing' | 'completed' | 'cancelled';
  amount: number;
  notes?: string;
  adminNotes?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  paymentProof?: string;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}