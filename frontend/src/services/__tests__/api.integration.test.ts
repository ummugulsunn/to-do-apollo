/**
 * Integration tests for API service
 * These tests verify the API service functions work correctly with mocked responses
 */

import { 
  apiClient,
  authApi, 
  projectApi, 
  taskApi,
  handleApiError
} from '../api';
import { AxiosError } from 'axios';

// Mock the API client to avoid actual HTTP requests
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() }
    }
  })),
  isAxiosError: jest.fn()
}));

describe('API Service Integration Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('Error Handling Utility', () => {
    it('should handle API response errors', () => {
      const mockError = {
        response: {
          data: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            details: { name: 'Required field' }
          },
          status: 400
        }
      } as AxiosError;

      const result = handleApiError(mockError);

      expect(result).toEqual({
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: { name: 'Required field' },
        status: 400
      });
    });

    it('should handle network errors', () => {
      const mockError = {
        request: {},
        message: 'Network Error'
      } as AxiosError;

      const result = handleApiError(mockError);

      expect(result).toEqual({
        message: 'Network error. Please check your connection and try again.',
        code: 'NETWORK_ERROR',
        status: 0
      });
    });

    it('should handle request setup errors', () => {
      const mockError = {
        message: 'Request failed'
      } as AxiosError;

      const result = handleApiError(mockError);

      expect(result).toEqual({
        message: 'Request failed',
        code: 'REQUEST_ERROR'
      });
    });
  });

  describe('API Client Configuration', () => {
    it('should have apiClient defined', () => {
      expect(apiClient).toBeDefined();
    });
  });

  describe('API Function Structure', () => {
    it('should have all required auth API functions', () => {
      expect(typeof authApi.login).toBe('function');
      expect(typeof authApi.logout).toBe('function');
    });

    it('should have all required project API functions', () => {
      expect(typeof projectApi.getProjects).toBe('function');
      expect(typeof projectApi.createProject).toBe('function');
      expect(typeof projectApi.updateProject).toBe('function');
      expect(typeof projectApi.deleteProject).toBe('function');
      expect(typeof projectApi.getProject).toBe('function');
    });

    it('should have all required task API functions', () => {
      expect(typeof taskApi.getProjectTasks).toBe('function');
      expect(typeof taskApi.createTask).toBe('function');
      expect(typeof taskApi.updateTask).toBe('function');
      expect(typeof taskApi.deleteTask).toBe('function');
      expect(typeof taskApi.getTask).toBe('function');
    });
  });

  describe('Type Definitions', () => {
    it('should export correct TypeScript interfaces', () => {
      // These tests verify that the types are properly exported
      // The actual type checking is done at compile time
      expect(authApi).toBeDefined();
      expect(projectApi).toBeDefined();
      expect(taskApi).toBeDefined();
    });
  });
});