import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://localhost:3000/api';

class ApiService {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use(async (config) => {
      if (!this.token) {
        this.token = await AsyncStorage.getItem('accessToken');
      }
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await AsyncStorage.removeItem('accessToken');
          this.token = null;
        }
        return Promise.reject(error);
      },
    );
  }

  async login(email: string, password: string): Promise<any> {
    const response = await this.client.post('/auth/login', { email, password });
    this.token = response.data.accessToken;
    await AsyncStorage.setItem('accessToken', this.token);
    return response.data;
  }

  async getProducts(): Promise<any> {
    const response = await this.client.get('/products');
    return response.data;
  }

  async createSale(items: any[], paymentMethod: string, customerId?: string): Promise<any> {
    const response = await this.client.post('/pos/complete-sale', {
      items,
      paymentMethod,
      customerId,
    });
    return response.data;
  }

  async getInventory(): Promise<any> {
    const response = await this.client.get('/inventory/levels');
    return response.data;
  }

  async syncPush(changes: any[]): Promise<any> {
    const response = await this.client.post('/sync/push', {
      changes,
      deviceId: 'mobile-pos',
    });
    return response.data;
  }

  async syncPull(): Promise<any> {
    const response = await this.client.get('/sync/pull', {
      params: { deviceId: 'mobile-pos' },
    });
    return response.data;
  }
}

export const apiService = new ApiService();