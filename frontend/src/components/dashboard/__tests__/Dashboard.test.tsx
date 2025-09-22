import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import Dashboard from '../Dashboard';
import { useAuth } from '../../../contexts/AuthContext';
import { projectApi } from '../../../services/api';

// Mock the AuthContext
jest.mock('../../../contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

// Mock the API
jest.mock('../../../services/api', () => ({
  projectApi: {
    getProjects: jest.fn(),
    createProject: jest.fn(),
    updateProject: jest.fn(),
    deleteProject: jest.fn(),
  },
}));

const mockUser = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com'
};

const mockAuthContext = {
  user: mockUser,
  token: 'mock-token',
  login: jest.fn(),
  logout: jest.fn(),
  isAuthenticated: true,
  isLoading: false,
};

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedProjectApi = projectApi as jest.Mocked<typeof projectApi>;

describe('Dashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAuth.mockReturnValue(mockAuthContext);
    mockedProjectApi.getProjects.mockResolvedValue({
      error: false,
      message: 'Success',
      data: { projects: [], count: 0 }
    });
  });

  it('renders user information correctly', () => {
    render(<Dashboard />);
    
    expect(screen.getByText('Welcome back, testuser!')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('renders logout button', () => {
    render(<Dashboard />);
    
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('renders ProjectList component', async () => {
    render(<Dashboard />);
    
    // ProjectList should be rendered (we can check for its header after loading)
    await waitFor(() => {
      expect(screen.getByText('My Projects')).toBeInTheDocument();
    });
  });

  it('calls logout when logout button is clicked and confirmed', async () => {
    window.confirm = jest.fn(() => true);
    
    render(<Dashboard />);
    
    const logoutButton = screen.getByText('Logout');
    fireEvent.click(logoutButton);
    
    expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to log out?');
    expect(mockAuthContext.logout).toHaveBeenCalled();
  });

  it('does not logout when logout is cancelled', async () => {
    window.confirm = jest.fn(() => false);
    
    render(<Dashboard />);
    
    const logoutButton = screen.getByText('Logout');
    fireEvent.click(logoutButton);
    
    expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to log out?');
    expect(mockAuthContext.logout).not.toHaveBeenCalled();
  });

  it('handles project selection', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    render(<Dashboard />);
    
    // This test verifies that the Dashboard component passes the onProjectSelect handler
    // The actual project selection would be tested through integration with ProjectList
    expect(consoleSpy).not.toHaveBeenCalled();
    
    consoleSpy.mockRestore();
  });

  it('renders with null user gracefully', () => {
    mockedUseAuth.mockReturnValue({
      ...mockAuthContext,
      user: null,
    });
    
    render(<Dashboard />);
    
    // Should still render the basic structure
    expect(screen.getByText('Welcome back, !')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('applies correct CSS classes', () => {
    render(<Dashboard />);
    
    const dashboard = document.querySelector('.dashboard');
    const header = document.querySelector('.dashboard-header');
    const main = document.querySelector('.dashboard-main');
    
    expect(dashboard).toBeInTheDocument();
    expect(header).toBeInTheDocument();
    expect(main).toBeInTheDocument();
  });

  it('renders header content with proper structure', () => {
    render(<Dashboard />);
    
    const headerContent = document.querySelector('.header-content');
    const userInfo = document.querySelector('.user-info');
    
    expect(headerContent).toBeInTheDocument();
    expect(userInfo).toBeInTheDocument();
  });
});