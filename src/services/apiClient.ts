import type { ApiResponse, ApiError } from '@/types/domain';
import { ERROR_MESSAGES } from '@/lib/constants';

const BASE_URL = '/api/v1';
const SIMULATE_DELAY = 300;

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    await new Promise((r) => setTimeout(r, SIMULATE_DELAY));

    const url = `${BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (options.method && options.method !== 'GET') {
      headers['X-CSRF-Token'] = 'mock-csrf-token';
    }

    try {
      const response = await fetch(url, { ...options, headers });
      if (!response.ok) {
        const error: ApiError = await response.json();
        throw error;
      }
      return response.json();
    } catch (err) {
      const apiError = err as ApiError;
      throw {
        code: apiError.code || 'NETWORK_ERROR',
        message: apiError.message || ERROR_MESSAGES.SERVICE_DEGRADED || '网络请求失败',
        requestId: apiError.requestId || '',
        details: apiError.details,
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint);
  }

  async post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async upload<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    await new Promise((r) => setTimeout(r, SIMULATE_DELAY));
    const url = `${BASE_URL}${endpoint}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
        headers: { 'X-CSRF-Token': 'mock-csrf-token' },
      });
      if (!response.ok) throw await response.json();
      return response.json();
    } catch (err) {
      throw err;
    }
  }
}

export const apiClient = new ApiClient();
