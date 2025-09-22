/**
 * API Service Module
 * 
 * This module provides a comprehensive HTTP client service for the Todo Application frontend.
 * It handles all communication with the backend API, including authentication, error handling,
 * loading states, and user feedback.
 * 
 * Key Features:
 * - Axios-based HTTP client with interceptors
 * - Automatic JWT token management
 * - Global loading state management
 * - Comprehensive error handling with user feedback
 * - Type-safe API methods for all endpoints
 * - Automatic token refresh and logout on authentication errors
 * 
 * Architecture:
 * - Uses axios interceptors for request/response processing
 * - Implements observer pattern for loading and feedback states
 * - Provides strongly-typed interfaces for all API data
 * - Centralizes all API configuration and error handling
 * 
 * @author Todo App Development Team
 * @version 1.0.0
 */

import axios, { AxiosError, AxiosResponse } from 'axios';

// API Configuration
// Use environment variable for API URL, fallback to localhost for development
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003/api';

/**
 * Axios HTTP Client Configuration
 * 
 * Creates a configured axios instance with:
 * - Base URL pointing to the backend API
 * - 10-second timeout for all requests
 * - JSON content type headers
 * - Request/response interceptors for auth and error handling
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout to prevent hanging requests
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Global Loading State Management
 * 
 * Tracks the number of active HTTP requests to provide a global loading indicator.
 * Uses the observer pattern to notify components about loading state changes.
 */

// Counter for active HTTP requests
let activeRequests = 0;

// Array of callback functions to notify about loading state changes
const loadingCallbacks: Array<(isLoading: boolean) => void> = [];

/**
 * Subscribe to global loading state changes.
 * 
 * @param callback Function to call when loading state changes
 * @returns Unsubscribe function to remove the callback
 */
export const subscribeToLoadingState = (callback: (isLoading: boolean) => void) => {
  loadingCallbacks.push(callback);
  
  // Return unsubscribe function
  return () => {
    const index = loadingCallbacks.indexOf(callback);
    if (index > -1) {
      loadingCallbacks.splice(index, 1);
    }
  };
};

/**
 * Update all subscribers with the current loading state.
 * Called whenever the active request count changes.
 */
const updateLoadingState = () => {
  const isLoading = activeRequests > 0;
  loadingCallbacks.forEach(callback => callback(isLoading));
};

// Add request interceptor to include auth token and manage loading state
apiClient.interceptors.request.use(
  (config) => {
    // Increment active requests counter
    activeRequests++;
    updateLoadingState();

    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    // Decrement counter on request error
    activeRequests = Math.max(0, activeRequests - 1);
    updateLoadingState();
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors and manage loading state
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Decrement active requests counter
    activeRequests = Math.max(0, activeRequests - 1);
    updateLoadingState();
    return response;
  },
  (error: AxiosError) => {
    // Decrement active requests counter
    activeRequests = Math.max(0, activeRequests - 1);
    updateLoadingState();

    // Handle authentication errors
    if (error.response?.status === 401) {
      // Token expired or invalid, clear auth data
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Types
export interface Project {
  id: number;
  name: string;
  user_id: number;
  task_count: number;
  completed_task_count: number;
  completion_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: number;
  description: string;
  is_completed: boolean;
  priority: 'high' | 'medium' | 'low';
  due_date?: string | null;
  project_id: number;
  created_at: string;
  updated_at: string;
}

export interface CreateProjectRequest {
  name: string;
}

export interface CreateTaskRequest {
  description: string;
  priority?: 'high' | 'medium' | 'low';
  due_date?: string;
}

export interface UpdateTaskRequest {
  is_completed?: boolean;
  description?: string;
  priority?: 'high' | 'medium' | 'low';
  due_date?: string;
}

export interface ApiResponse<T> {
  error: boolean;
  message: string;
  data?: T;
  code?: string;
  details?: Record<string, string>;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, string>;
  status?: number;
}

// Error handling utilities
export const handleApiError = (error: AxiosError): ApiError => {
  if (error.response?.data) {
    const errorData = error.response.data as any;
    return {
      message: errorData.message || 'An error occurred',
      code: errorData.code,
      details: errorData.details,
      status: error.response.status,
    };
  }
  
  if (error.request) {
    // Network error
    return {
      message: 'Network error. Please check your connection and try again.',
      code: 'NETWORK_ERROR',
      status: 0,
    };
  }
  
  // Request setup error
  return {
    message: error.message || 'An unexpected error occurred',
    code: 'REQUEST_ERROR',
  };
};

// User feedback utilities
export interface UserFeedback {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  details?: string;
}

const feedbackCallbacks: Array<(feedback: UserFeedback) => void> = [];

export const subscribeToFeedback = (callback: (feedback: UserFeedback) => void) => {
  feedbackCallbacks.push(callback);
  return () => {
    const index = feedbackCallbacks.indexOf(callback);
    if (index > -1) {
      feedbackCallbacks.splice(index, 1);
    }
  };
};

export const showFeedback = (feedback: UserFeedback) => {
  feedbackCallbacks.forEach(callback => callback(feedback));
};

// Enhanced API wrapper with error handling and user feedback
const apiWrapper = async <T>(
  apiCall: () => Promise<AxiosResponse<ApiResponse<T>>>,
  options: {
    showSuccessMessage?: boolean;
    successMessage?: string;
    showErrorMessage?: boolean;
    errorMessage?: string;
  } = {}
): Promise<ApiResponse<T>> => {
  try {
    const response = await apiCall();
    const data = response.data;
    
    // Show success feedback if requested
    if (options.showSuccessMessage && !data.error) {
      showFeedback({
        type: 'success',
        message: options.successMessage || data.message || 'Operation completed successfully',
      });
    }
    
    return data;
  } catch (error) {
    const apiError = handleApiError(error as AxiosError);
    
    // Show error feedback if requested (default: true)
    if (options.showErrorMessage !== false) {
      showFeedback({
        type: 'error',
        message: options.errorMessage || apiError.message,
        details: apiError.details ? Object.values(apiError.details).join(', ') : undefined,
      });
    }
    
    // Return error response format
    return {
      error: true,
      message: apiError.message,
      code: apiError.code,
      details: apiError.details,
    };
  }
};

// Authentication API functions
export const authApi = {
  // Login with username and password
  login: async (username: string, password: string): Promise<ApiResponse<{ token: string; user: any }>> => {
    return apiWrapper(
      () => apiClient.post('/auth/login', { username, password }),
      {
        showSuccessMessage: true,
        successMessage: 'Login successful',
        showErrorMessage: true,
      }
    );
  },

  // Logout (invalidate token)
  logout: async (): Promise<ApiResponse<{}>> => {
    return apiWrapper(
      () => apiClient.post('/auth/logout'),
      {
        showSuccessMessage: false,
        showErrorMessage: false, // Handle logout errors silently
      }
    );
  },
};

// Export/Import API functions
export const exportApi = {
  // Export projects in specified format
  exportProjects: async (format: 'json' | 'csv'): Promise<Blob> => {
    const response = await apiClient.get(`/export/projects/${format}`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Import projects from file
  importProjects: async (file: File): Promise<ApiResponse<{ imported_projects: number; imported_tasks: number; errors: string[] }>> => {
    const formData = new FormData();
    formData.append('file', file);
    
    return apiWrapper(() => apiClient.post('/export/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    }), {
      showSuccessMessage: true,
      successMessage: 'Projects imported successfully',
      showErrorMessage: true,
      errorMessage: 'Failed to import projects',
    });
  },
};

// Project API functions
export const projectApi = {
  // Get all projects for the authenticated user
  getProjects: async (): Promise<ApiResponse<{ projects: Project[]; count: number }>> => {
    return apiWrapper(
      () => apiClient.get('/projects'),
      {
        showSuccessMessage: false,
        showErrorMessage: true,
        errorMessage: 'Failed to load projects',
      }
    );
  },

  // Create a new project
  createProject: async (projectData: CreateProjectRequest): Promise<ApiResponse<{ project: Project }>> => {
    return apiWrapper(
      () => apiClient.post('/projects', projectData),
      {
        showSuccessMessage: true,
        successMessage: 'Project created successfully',
        showErrorMessage: true,
        errorMessage: 'Failed to create project',
      }
    );
  },

  // Update an existing project
  updateProject: async (projectId: number, projectData: CreateProjectRequest): Promise<ApiResponse<{ project: Project }>> => {
    return apiWrapper(
      () => apiClient.put(`/projects/${projectId}`, projectData),
      {
        showSuccessMessage: true,
        successMessage: 'Project updated successfully',
        showErrorMessage: true,
        errorMessage: 'Failed to update project',
      }
    );
  },

  // Delete a project
  deleteProject: async (projectId: number): Promise<ApiResponse<{}>> => {
    return apiWrapper(
      () => apiClient.delete(`/projects/${projectId}`),
      {
        showSuccessMessage: true,
        successMessage: 'Project deleted successfully',
        showErrorMessage: true,
        errorMessage: 'Failed to delete project',
      }
    );
  },

  // Get a specific project with tasks
  getProject: async (projectId: number): Promise<ApiResponse<{ project: Project }>> => {
    return apiWrapper(
      () => apiClient.get(`/projects/${projectId}`),
      {
        showSuccessMessage: false,
        showErrorMessage: true,
        errorMessage: 'Failed to load project details',
      }
    );
  },
};

// Task API functions
export const taskApi = {
  // Get all tasks for a specific project
  getProjectTasks: async (projectId: number): Promise<ApiResponse<{ tasks: Task[]; count: number; project: { id: number; name: string } }>> => {
    return apiWrapper(
      () => apiClient.get(`/projects/${projectId}/tasks`),
      {
        showSuccessMessage: false,
        showErrorMessage: true,
        errorMessage: 'Failed to load tasks',
      }
    );
  },

  // Create a new task in a project
  createTask: async (projectId: number, taskData: CreateTaskRequest): Promise<ApiResponse<{ task: Task }>> => {
    return apiWrapper(
      () => apiClient.post(`/projects/${projectId}/tasks`, taskData),
      {
        showSuccessMessage: true,
        successMessage: 'Task created successfully',
        showErrorMessage: true,
        errorMessage: 'Failed to create task',
      }
    );
  },

  // Update an existing task
  updateTask: async (taskId: number, taskData: UpdateTaskRequest): Promise<ApiResponse<{ task: Task }>> => {
    return apiWrapper(
      () => apiClient.put(`/tasks/${taskId}`, taskData),
      {
        showSuccessMessage: taskData.description ? true : false, // Only show success for description updates
        successMessage: taskData.description ? 'Task updated successfully' : undefined,
        showErrorMessage: true,
        errorMessage: 'Failed to update task',
      }
    );
  },

  // Delete a task
  deleteTask: async (taskId: number): Promise<ApiResponse<{}>> => {
    return apiWrapper(
      () => apiClient.delete(`/tasks/${taskId}`),
      {
        showSuccessMessage: true,
        successMessage: 'Task deleted successfully',
        showErrorMessage: true,
        errorMessage: 'Failed to delete task',
      }
    );
  },

  // Get a specific task
  getTask: async (taskId: number): Promise<ApiResponse<{ task: Task }>> => {
    return apiWrapper(
      () => apiClient.get(`/tasks/${taskId}`),
      {
        showSuccessMessage: false,
        showErrorMessage: true,
        errorMessage: 'Failed to load task details',
      }
    );
  },
};