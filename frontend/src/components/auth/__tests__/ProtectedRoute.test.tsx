import React from 'react';
import { render, screen } from '@testing-library/react';
import ProtectedRoute from '../ProtectedRoute';

// Mock the AuthContext
const mockAuthContext = {
  user: null,
  token: null,
  login: jest.fn(),
  logout: jest.fn(),
  isAuthenticated: false,
  isLoading: false,
};

jest.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

// Mock react-router-dom Navigate component
const MockNavigate = ({ to }: { to: string }) => (
  <div data-testid="navigate-to">{to}</div>
);

// Mock useLocation hook
const mockUseLocation = jest.fn(() => ({ pathname: '/test' }));

jest.mock('react-router-dom', () => ({
  Navigate: MockNavigate,
  useLocation: mockUseLocation,
}));

// Test component to render inside protected route
const TestComponent: React.FC = () => <div>Protected Content</div>;

describe('ProtectedRoute', () => {
  beforeEach(() => {
    // Reset mock values
    mockAuthContext.isAuthenticated = false;
    mockAuthContext.isLoading = false;
    mockAuthContext.user = null;
    mockAuthContext.token = null;
    jest.clearAllMocks();
  });

  it('should show loading spinner when authentication is loading', () => {
    mockAuthContext.isLoading = true;
    
    render(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('should redirect to login when not authenticated', () => {
    mockAuthContext.isAuthenticated = false;
    mockAuthContext.isLoading = false;
    
    render(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByTestId('navigate-to')).toHaveTextContent('/login');
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('should render protected content when authenticated', () => {
    mockAuthContext.isAuthenticated = true;
    mockAuthContext.isLoading = false;
    mockAuthContext.user = { id: 1, username: 'testuser', email: 'test@example.com' };
    mockAuthContext.token = 'valid-token';
    
    render(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(screen.queryByTestId('navigate-to')).not.toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('should render children correctly when authenticated', () => {
    mockAuthContext.isAuthenticated = true;
    mockAuthContext.isLoading = false;
    
    render(
      <ProtectedRoute>
        <div data-testid="child-1">Child 1</div>
        <div data-testid="child-2">Child 2</div>
      </ProtectedRoute>
    );

    expect(screen.getByTestId('child-1')).toBeInTheDocument();
    expect(screen.getByTestId('child-2')).toBeInTheDocument();
  });
});