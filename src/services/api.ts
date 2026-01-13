import farmOwnersData from "@/data/farmOwners.json";
import statisticsData from "@/data/statistics.json";
import weatherAlertsData from "@/data/weatherAlerts.json";
import dashboardData from "@/data/dashboard.json";
import hiveLocationsData from "@/data/hiveLocations.json";
import { FarmOwner, FarmerStatistic, WeatherAlert, HiveLocationData, MonthlyData, DashboardStats, UserAccount, BeekeepersProductionResponse, MonthlyProductionResponse, HiveHealthResponse, FarmStatsResponse, Post, PostsResponse, PostStatus, Comment, CommentsResponse, PaymentStatsResponse, TransactionDetailResponse, TransactionsResponse } from "@/types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://beenotebemd01.up.railway.app/api";
const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const AUTH_FLAG_KEY = "admin_authenticated";
const isBrowser = typeof window !== "undefined";
let refreshPromise: Promise<string | null> | null = null;

type LoginPayload = {
  username: string;
  password: string;
};

type LoginResponse = {
  message: string;
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    username: string;
    full_name: string;
    email: string;
    role: string;
  };
};

type UsersResponse = {
  data: UserAccount[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
  };
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getAuthHeaders = () => {
  if (!isBrowser) return {};
  const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const clearAuthState = () => {
  if (!isBrowser) return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem("user_info");
  window.localStorage.removeItem(AUTH_FLAG_KEY);
};

const storeTokens = (accessToken?: string, refreshToken?: string) => {
  if (!isBrowser) return;
  if (accessToken) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  }
  if (refreshToken) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

async function refreshAccessToken(): Promise<string | null> {
  if (!isBrowser) return null;
  const currentRefreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!currentRefreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refreshToken: currentRefreshToken }),
        });

        if (!response.ok) {
          throw new Error("Refresh token không hợp lệ");
        }

        const data = await response.json().catch(() => ({}));
        const newAccessToken = (data as { accessToken?: string; token?: string }).accessToken
          || (data as { accessToken?: string; token?: string }).token;
        const newRefreshToken = (data as { refreshToken?: string }).refreshToken;

        if (!newAccessToken) {
          throw new Error("Không có access token mới");
        }

        storeTokens(newAccessToken, newRefreshToken);
        return newAccessToken;
      } catch (error) {
        clearAuthState();
        console.error("Không thể refresh token:", error);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

type RequestOptions = {
  retryOnUnauthorized?: boolean;
  authTokenOverride?: string;
};

async function request<T>(path: string, init?: RequestInit, options: RequestOptions = {}): Promise<T> {
  const { retryOnUnauthorized = true, authTokenOverride } = options;
  const headers = new Headers({
    "Content-Type": "application/json",
    ...getAuthHeaders(),
  });

  if (init?.headers) {
    const initHeaders = new Headers(init.headers as HeadersInit);
    initHeaders.forEach((value, key) => headers.set(key, value));
  }

  if (authTokenOverride) {
    headers.set("Authorization", `Bearer ${authTokenOverride}`);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (response.status === 401 && retryOnUnauthorized) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return request<T>(path, init, { retryOnUnauthorized: false, authTokenOverride: newToken });
    }
    throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
  }

  const data = await response.json().catch(() => undefined);
  if (!response.ok) {
    const message = (data as { message?: string })?.message || "Có lỗi xảy ra";
    throw new Error(message);
  }

  return data as T;
}

export const api = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    return request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getUsers(page = 1, pageSize = 10): Promise<UsersResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });

    return request<UsersResponse>(`/users?${params.toString()}`, {
      method: "GET",
    });
  },

  async createUser(payload: {
    username: string;
    password: string;
    full_name: string;
    email: string;
    role: string;
  }): Promise<UserAccount> {
    return request<UserAccount>("/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // Farm Owners
  async getFarmOwners(): Promise<FarmOwner[]> {
    await delay(300);
    return farmOwnersData as FarmOwner[];
  },

  async getFarmOwner(id: number): Promise<FarmOwner | undefined> {
    await delay(200);
    const owners = farmOwnersData as FarmOwner[];
    return owners.find(owner => owner.id === id);
  },

  async updateUser(id: number, fullName: string): Promise<void> {
    return request(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify({ full_name: fullName }),
    });
  },

  async updateUserStatus(id: number, isActive: boolean): Promise<void> {
    return request(`/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: isActive }),
    });
  },

  async updateFarmOwnerStatus(id: number, status: "active" | "locked"): Promise<void> {
    const isActive = status === "active";
    return api.updateUserStatus(id, isActive);
  },

  async addFarmOwner(owner: Omit<FarmOwner, "id">): Promise<FarmOwner> {
    await delay(300);
    const newOwner = { ...owner, id: Date.now() };
    return newOwner;
  },

  // Statistics
  async getStatistics(): Promise<FarmerStatistic[]> {
    await delay(300);
    return statisticsData as FarmerStatistic[];
  },

  // Weather Alerts
  async getWeatherAlerts(): Promise<WeatherAlert[]> {
    await delay(300);
    return weatherAlertsData as WeatherAlert[];
  },

  async sendWeatherAlert(message: string): Promise<void> {
    await delay(400);
    console.log(`Sending weather alert: ${message}`);
  },

  // Dashboard
  async getDashboardData(): Promise<{ monthlyData: MonthlyData[], stats: DashboardStats }> {
    await delay(300);
    return dashboardData as { monthlyData: MonthlyData[], stats: DashboardStats };
  },

  // Hive Locations
  async getHiveLocations(ownerId: string): Promise<HiveLocationData | undefined> {
    await delay(300);
    const data = hiveLocationsData as Record<string, HiveLocationData>;
    return data[ownerId];
  },

  // Weather API (OpenWeatherMap)
  async getWeatherForLocation(lat: number, lng: number): Promise<any> {
    // Mock weather data - in production, replace with actual API call
    await delay(200);
    return {
      temp: 28,
      humidity: 65,
      wind: 12,
      condition: "Có Mây",
    };
  },

  // Stats APIs
  async getBeekeepersProduction(): Promise<BeekeepersProductionResponse> {
    return request<BeekeepersProductionResponse>("/stats/beekeepers-production", {
      method: "GET",
    });
  },

  async getMonthlyProduction(year: number = new Date().getFullYear()): Promise<MonthlyProductionResponse> {
    const params = new URLSearchParams({
      year: year.toString(),
    });
    return request<MonthlyProductionResponse>(`/stats/monthly-production?${params.toString()}`, {
      method: "GET",
    });
  },

  async getHiveHealth(): Promise<HiveHealthResponse> {
    return request<HiveHealthResponse>("/stats/hive-health", {
      method: "GET",
    });
  },

  async getFarmStats(farmId: number = 1): Promise<FarmStatsResponse> {
    return request<FarmStatsResponse>(`/stats/farms/${farmId}`, {
      method: "GET",
    });
  },

  // Posts APIs
  async getPendingPosts(): Promise<Post[]> {
    return request<{ data: Post[] }>("/posts/admin/pending", {
      method: "GET",
    }).then(res => res.data);
  },

  async approvePost(postId: number): Promise<{ message: string }> {
    return request<{ message: string }>(`/posts/${postId}/approve`, {
      method: "PUT",
    });
  },

  async rejectPost(postId: number): Promise<{ message: string }> {
    return request<{ message: string }>(`/posts/${postId}/reject`, {
      method: "PUT",
    });
  },

  async getPosts(page: number = 1, pageSize: number = 10, status?: PostStatus): Promise<PostsResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });
    if (status) {
      params.append("status", status);
    }
    return request<PostsResponse>(`/posts?${params.toString()}`, {
      method: "GET",
    });
  },

  async getPostComments(postId: number): Promise<Comment[]> {
    return request<CommentsResponse>(`/posts/${postId}/comments`, {
      method: "GET",
    }).then(res => res.data);
  },

  async getPost(postId: number): Promise<Post> {
    // Lấy từ danh sách posts, tìm post có post_id trùng
    const response = await this.getPosts(1, 1000);
    const post = response.data.find(p => p.post_id === postId);
    if (!post) {
      throw new Error("Không tìm thấy bài đăng");
    }
    return post;
  },

  // Payment Stats APIs
  async getPaymentStats(): Promise<PaymentStatsResponse> {
    return request<PaymentStatsResponse>("/paymentStats/summary", {
      method: "GET",
    });
  },

  async getTransactionDetail(transactionId: number): Promise<TransactionDetailResponse> {
    return request<TransactionDetailResponse>(`/paymentStats/transaction/${transactionId}`, {
      method: "GET",
    });
  },

  async getTransactions(): Promise<TransactionsResponse> {
    return request<TransactionsResponse>("/paymentStats/transactions", {
      method: "GET",
    });
  },
};
