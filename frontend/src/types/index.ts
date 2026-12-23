export interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  phone?: string | null;
  department?: string | null;
  course?: string | null;
  hostel_block?: string | null;
  student_id?: string | null;
  profile_photo?: string | null;
  average_rating: number;
  completed_transactions: number;
  active_listings: number;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  is_custom: boolean;
  is_active: boolean;
  created_at: string;
}

export interface ListingImage {
  id: number;
  listing_id: number;
  image_url: string;
  is_primary: boolean;
  created_at: string;
}

export interface Listing {
  id: number;
  title: string;
  description: string;
  category_id: number;
  owner_id: number;
  price: number;
  security_deposit: number;
  condition: string;
  hostel_block?: string | null;
  is_available: boolean;
  is_active: boolean;
  images: ListingImage[];
  created_at: string;
  updated_at: string;
  owner_name?: string;
  primary_image?: string | null;
}

export interface ListingCreate {
  title: string;
  description: string;
  category_id: number;
  price?: number;
  security_deposit?: number;
  condition?: string;
  hostel_block?: string;
}

export interface WantedRequest {
  id: number;
  title: string;
  description: string;
  category_id: number;
  requester_id: number;
  max_budget?: number | null;
  required_duration?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: number;
  listing_id: number;
  borrower_id: number;
  owner_id: number;
  status: string;
  agreed_price: number;
  security_deposit: number;
  start_date?: string | null;
  end_date?: string | null;
  handover_confirmed_at?: string | null;
  receipt_confirmed_at?: string | null;
  return_confirmed_at?: string | null;
  owner_return_confirmed_at?: string | null;
  is_overdue: boolean;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  content: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export interface Review {
  id: number;
  transaction_id: number;
  reviewer_id: number;
  reviewee_id: number;
  rating: number;
  comment?: string | null;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
}