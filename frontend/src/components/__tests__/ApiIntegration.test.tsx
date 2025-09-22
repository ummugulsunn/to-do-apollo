/**
 * Integration tests for React components with API service
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '../../contexts/AuthContext';
import NotificationSystem from '../common/NotificationSystem';
import GlobalLoadingProvider from '../common/GlobalLoadingProvider';

// Mock the API service
jest.mock('../../services/api', () => ({
  subscribeToLoadingState: jest.fn((callback) => {
    // Simulate loading state changes
    setTimeout(() => callback(true), 10);
    setTimeout(() => callback(false), 100);
    return jest.fn(); // unsubscribe function
  }),
  subscribeToFeedback: jest.fn((callback) => {
    // Simulate feedback message
    setTimeout(() => callback({
      type: 'success',
      message: 'Test notification'
    }), 50);
    return jest.fn(); // unsubscribe function
  }),
  authApi: {
    login: jest.fn(),
    logout: jest.fn()
  },
  projectApi: {
    getProjects: jest.fn(),
    createProject: jest.fn(),
    updateProject: jest.fn(),
    deleteProject: jest.fn(),
    getProject: jest.fn()
  },
  taskApi: {
    getProjectTasks: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
    getTask: jest.fn()
  }
}));

describe('API Integration with React Components', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should render NotificationSystem without errors', () => {
    render(<NotificationSystem />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('should render GlobalLoadingProvider without errors', () => {
    render(<GlobalLoadingProvider />);
    // Loading provider should not render anything initially
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('should integrate with AuthProvider', () => {
    render(
      <AuthProvider>
        <div>Test content</div>
      </AuthProvider>
    );
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('should handle notification system integration', () => {
    const { container } = render(<NotificationSystem />);
    // Should render the notification container
    expect(container.querySelector('.notification-container')).toBeInTheDocument();
  });

  it('should handle loading provider integration', () => {
    const { container } = render(<GlobalLoadingProvider />);
    // Should render without errors (loading provider may not show anything initially)
    expect(container).toBeInTheDocument();
  });

  it('should work with complete app structure', () => {
    render(
      <AuthProvider>
        <div className="App">
          <div>Main content</div>
          <NotificationSystem />
          <GlobalLoadingProvider />
        </div>
      </AuthProvider>
    );

    expect(screen.getByText('Main content')).toBeInTheDocument();
  });
});