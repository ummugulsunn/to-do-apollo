import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import LoginForm from '../LoginForm';

// Mock the AuthContext
const mockLogin = jest.fn();
jest.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({
    login: mockLogin,
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    logout: jest.fn(),
  }),
}));

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('LoginForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderLoginForm = () => {
    return render(<LoginForm />);
  };

  it('should render login form with all required fields', () => {
    renderLoginForm();

    expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
    expect(screen.getByText(/test credentials/i)).toBeInTheDocument();
  });

  it('should show validation errors for empty fields', async () => {
    renderLoginForm();

    const submitButton = screen.getByRole('button', { name: /login/i });
    await userEvent.click(submitButton);

    expect(screen.getByText('Username is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });

  it('should show validation error for short password', async () => {
    renderLoginForm();

    const passwordInput = screen.getByLabelText(/password/i);
    await userEvent.type(passwordInput, 'ab');

    const submitButton = screen.getByRole('button', { name: /login/i });
    await userEvent.click(submitButton);

    expect(screen.getByText('Password must be at least 3 characters')).toBeInTheDocument();
  });

  it('should clear field errors when user starts typing', async () => {
    renderLoginForm();

    // Trigger validation errors
    const submitButton = screen.getByRole('button', { name: /login/i });
    await userEvent.click(submitButton);

    expect(screen.getByText('Username is required')).toBeInTheDocument();

    // Start typing in username field
    const usernameInput = screen.getByLabelText(/username/i);
    await userEvent.type(usernameInput, 'test');

    expect(screen.queryByText('Username is required')).not.toBeInTheDocument();
  });

  it('should handle successful login', async () => {
    const mockResponse = {
      data: {
        access_token: 'mock-token',
        user: { id: 1, username: 'testuser', email: 'test@example.com' },
      },
    };

    mockedAxios.post.mockResolvedValueOnce(mockResponse);

    renderLoginForm();

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await userEvent.type(usernameInput, 'testuser');
    await userEvent.type(passwordInput, 'password');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith('http://localhost:5000/api/auth/login', {
        username: 'testuser',
        password: 'password',
      });
    });

    expect(mockLogin).toHaveBeenCalledWith('mock-token', {
      id: 1,
      username: 'testuser',
      email: 'test@example.com',
    });
  });

  it('should handle login failure with 401 error', async () => {
    const mockError = {
      response: {
        status: 401,
        data: { message: 'Invalid credentials' },
      },
    };

    mockedAxios.post.mockRejectedValueOnce(mockError);

    renderLoginForm();

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await userEvent.type(usernameInput, 'wronguser');
    await userEvent.type(passwordInput, 'wrongpass');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Invalid username or password')).toBeInTheDocument();
    });
  });

  it('should handle network error', async () => {
    const mockError = new Error('Network Error');

    mockedAxios.post.mockRejectedValueOnce(mockError);

    renderLoginForm();

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await userEvent.type(usernameInput, 'testuser');
    await userEvent.type(passwordInput, 'password');
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('An error occurred during login. Please try again.')).toBeInTheDocument();
    });
  });

  it('should disable form during loading', async () => {
    // Mock a delayed response
    mockedAxios.post.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));

    renderLoginForm();

    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await userEvent.type(usernameInput, 'testuser');
    await userEvent.type(passwordInput, 'password');
    await userEvent.click(submitButton);

    // Check that form is disabled during loading
    expect(screen.getByText('Logging in...')).toBeInTheDocument();
    expect(usernameInput).toBeDisabled();
    expect(passwordInput).toBeDisabled();
    expect(submitButton).toBeDisabled();
  });

  it('should display test credentials', () => {
    renderLoginForm();

    expect(screen.getByText('admin / admin')).toBeInTheDocument();
    expect(screen.getByText('user1 / password')).toBeInTheDocument();
    expect(screen.getByText('user2 / password')).toBeInTheDocument();
  });
});