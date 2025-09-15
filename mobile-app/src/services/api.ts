import axios, {AxiosResponse, AxiosError} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';

// API Base URL - Update this to your Flask backend URL
const BASE_URL = Platform.select({
  ios: 'http://localhost:5000/api',
  android: 'http://10.0.2.2:5000/api', // Android emulator localhost
  default: 'http://localhost:5000/api',
});

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management
const TOKEN_KEY = 'auth_token';

export const getStoredToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error('Error getting stored token:', error);
    return null;
  }
};

export const storeToken = async (token: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.error('Error storing token:', error);
  }
};

export const removeToken = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('Error removing token:', error);
  }
};

// Request interceptor to add auth token
api.interceptors.request.use(
  async config => {
    const token = await getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// Response interceptor to handle errors
api.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await removeToken();
      // Navigate to login screen - this will be handled by navigation
    }
    return Promise.reject(error);
  },
);

// Types
export interface User {
  id: number;
  email: string;
  role: 'student' | 'faculty' | 'hod' | 'admin';
  name: string;
  roll_number?: string;
  department?: string;
  year?: number;
  employee_id?: string;
  designation?: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
}

export interface ODRequest {
  id: number;
  student_id: number;
  student_name?: string;
  student_roll?: string;
  student_department?: string;
  event_name: string;
  event_start_date: string;
  event_end_date: string;
  event_type: 'intra_college' | 'inter_college';
  college_name?: string;
  host_institution?: string;
  od_file_name: string;
  status: 'pending' | 'approved' | 'rejected';
  approved_by?: number;
  approver_name?: string;
  approval_date?: string;
  comments?: string;
  proof_submitted: boolean;
  certificate_submitted: boolean;
  created_at: string;
  updated_at: string;
}

export interface Proof {
  id: number;
  od_request_id: number;
  proof_type: 'attendance_proof' | 'certificate';
  file_name: string;
  file_size: number;
  file_type: string;
  validation_status: 'pending' | 'validated' | 'failed';
  validation_score?: number;
  uploaded_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  od_request_id?: number;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  user: User;
}

// Auth API
export const authAPI = {
  studentLogin: (loginId: string, password: string): Promise<AxiosResponse<LoginResponse>> =>
    api.post('/auth/student-login', {login_id: loginId, password}),

  facultyLogin: (email: string, password: string): Promise<AxiosResponse<LoginResponse>> =>
    api.post('/auth/faculty-login', {email, password}),

  registerStudent: (userData: {
    email: string;
    password: string;
    roll_number: string;
    name: string;
    department: string;
    year?: number;
    phone?: string;
  }): Promise<AxiosResponse<{message: string; user: User}>> =>
    api.post('/auth/register-student', userData),

  getProfile: (): Promise<AxiosResponse<{user: User}>> =>
    api.get('/auth/profile'),

  getNotifications: (): Promise<AxiosResponse<{notifications: Notification[]}>> =>
    api.get('/auth/notifications'),

  markNotificationRead: (notificationId: number): Promise<AxiosResponse<{message: string}>> =>
    api.put(`/auth/notifications/${notificationId}/read`),
};

// OD Request API
export const odAPI = {
  createODRequest: (formData: FormData): Promise<AxiosResponse<{message: string; od_request: ODRequest}>> =>
    api.post('/od/create', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  getMyODRequests: (): Promise<AxiosResponse<{od_requests: ODRequest[]}>> =>
    api.get('/od/my-requests'),

  uploadProof: (odId: number, formData: FormData): Promise<AxiosResponse<{message: string; proof: Proof}>> =>
    api.post(`/od/upload-proof/${odId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  getODProofs: (odId: number): Promise<AxiosResponse<{proofs: Proof[]}>> =>
    api.get(`/od/proofs/${odId}`),
};

// Admin API
export const adminAPI = {
  getAllODRequests: (params?: {
    status?: string;
    department?: string;
    event_type?: string;
    start_date?: string;
    end_date?: string;
    student_name?: string;
    roll_number?: string;
    page?: number;
    per_page?: number;
  }): Promise<AxiosResponse<{
    od_requests: ODRequest[];
    total: number;
    pages: number;
    current_page: number;
    per_page: number;
  }>> =>
    api.get('/admin/od-requests', {params}),

  getODRequestDetails: (odId: number): Promise<AxiosResponse<{od_request: ODRequest; proofs: Proof[]}>> =>
    api.get(`/admin/od-requests/${odId}`),

  approveODRequest: (odId: number, comments?: string): Promise<AxiosResponse<{message: string; od_request: ODRequest}>> =>
    api.put(`/admin/od-requests/${odId}/approve`, {comments}),

  rejectODRequest: (odId: number, comments: string): Promise<AxiosResponse<{message: string; od_request: ODRequest}>> =>
    api.put(`/admin/od-requests/${odId}/reject`, {comments}),

  getDashboardStats: (): Promise<AxiosResponse<{
    total_requests: number;
    pending_requests: number;
    approved_requests: number;
    rejected_requests: number;
    approved_with_proofs: number;
    approved_with_certificates: number;
    recent_requests: number;
  }>> =>
    api.get('/admin/dashboard/stats'),

  getStudents: (params?: {
    department?: string;
    year?: number;
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<AxiosResponse<{
    students: User[];
    total: number;
    pages: number;
    current_page: number;
    per_page: number;
  }>> =>
    api.get('/admin/students', {params}),

  getDepartments: (): Promise<AxiosResponse<{departments: string[]}>> =>
    api.get('/admin/departments'),

  sendProofReminder: (odId: number): Promise<AxiosResponse<{message: string}>> =>
    api.post(`/od/reminder/${odId}`),
};

export default api;