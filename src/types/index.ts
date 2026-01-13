export interface FarmOwner {
  id: number;
  name: string;
  email: string;
  hives: number;
  logs: number;
  warnings: number;
  status: "active" | "locked";
  lastActive: string;
}

export interface FarmerStatistic {
  id: number;
  name: string;
  hives: number;
  totalOutput: number;
  avgOutput: number;
  lastHarvest: string;
  status: "active" | "inactive";
}

export interface WeatherAlert {
  id: number;
  type: string;
  severity: "high" | "medium" | "low";
  location: string;
  lat: number;
  lng: number;
  date: string;
  description: string;
}

export interface Hive {
  id: number;
  name: string;
  lat: number;
  lng: number;
  beeCount: number;
  lastInspection: string;
  status: "healthy" | "warning" | "critical";
}

export interface HiveLocationData {
  owner: string;
  hives: Hive[];
}

export interface MonthlyData {
  month: string;
  owners: number;
  hives: number;
  output: number;
}

export interface DashboardStats {
  totalOwners: number;
  activeHives: number;
  totalOutput: number;
  activeWarnings: number;
}

export interface WeatherData {
  temp: number;
  humidity: number;
  wind: number;
  condition: string;
}

export interface UserAccount {
  user_id: number;
  username: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: string;
  is_active: number;
  farms_count: number | null;
  hive_count: number | null;
  diary_count: number | null;
  alert_count: number | null;
}

export interface BeekeeperProduction {
  user_id: number;
  full_name: string;
  email: string;
  is_active: number;
  hive_count: number;
  total_honey_kg: number;
  avg_honey_per_hive_kg: number;
  last_harvest_date: string | null;
}

export interface BeekeepersProductionResponse {
  summary: {
    total_beekeepers: number;
    total_hives: number;
    total_honey_kg: number;
  };
  data: BeekeeperProduction[];
}

export interface MonthlyProductionData {
  month: number;
  total_kg: number;
}

export interface MonthlyProductionResponse {
  year: number;
  data: MonthlyProductionData[];
}

export interface HiveHealthItem {
  tinh_trang: "HEALTHY" | "NEED_CHECK" | "WEAK" | "ALERT";
  so_luong: number;
}

export type HiveHealthResponse = HiveHealthItem[];

export interface FarmStatsFarm {
  farm_id: number;
  farm_name: string;
  manager_id: number;
  lat: string;
  lng: string;
  address: string;
  created_at: string;
  updated_at: string;
}

export interface FarmStatsSummary {
  total_hives: number;
  total_honey_kg: string;
}

export interface FarmStatsResponse {
  success: boolean;
  data: {
    farm: FarmStatsFarm;
    summary: FarmStatsSummary;
    honeyByDay: any[];
    by_status: any[];
    hives: any[];
  };
}

export type PostStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Post {
  post_id: number;
  user_id: number;
  content: string;
  image_url: string | null;
  status: PostStatus;
  created_at: string;
  updated_at?: string;
  author_name: string;
  author_username: string;
  author_avatar?: string | null;
  comment_count?: number;
  like_count?: number;
  share_count?: number;
  liked?: number;
}

export interface PostsResponse {
  data: Post[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
  };
}

export interface Comment {
  comment_id: number;
  user_id: number;
  comment: string;
  created_at: string;
  updated_at?: string | null;
  author_name: string;
  author_username: string;
  author_avatar?: string | null;
  like_count?: number;
  liked?: number;
}

export interface CommentsResponse {
  data: Comment[];
}

export interface PaymentUser {
  user_id: number;
  username: string;
  total_transactions: number;
  total_amount: string;
}

export interface PaymentSummary {
  total_transactions: number;
  total_amount: string;
  total_amount_pro_monthly: string;
  total_amount_pro_yearly: string;
}

export interface PaymentStatsResponse {
  status: boolean;
  summary: PaymentSummary;
  users: PaymentUser[];
}

export interface PaymentUserWithDetails extends PaymentUser {
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface TransactionDetail {
  id: number;
  user_id: number;
  username: string;
  email: string;
  order_id: string;
  amount: number;
  type: string;
  bank_code: string | null;
  response_code: string | null;
  status: "pending" | "completed" | "success" | "failed";
  created_at: string;
}

export interface TransactionDetailResponse {
  status: boolean;
  data: TransactionDetail;
}

export interface Transaction {
  id: number;
  order_id: string;
  amount: number;
  type: string;
  bank_code: string | null;
  status: "pending" | "completed" | "success" | "failed";
  created_at: string;
  username: string;
}

export interface TransactionsResponse {
  status: boolean;
  data: Transaction[];
}