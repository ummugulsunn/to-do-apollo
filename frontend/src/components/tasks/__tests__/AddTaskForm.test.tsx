import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AddTaskForm from '../AddTaskForm';

describe('AddTaskForm', () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders form with correct elements', () => {
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    expect(screen.getByPlaceholderText('Enter task description...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
    expect(screen.getByText('0/500')).toBeInTheDocument();
    expect(screen.getByText(/Tip: Press Ctrl\+Enter/)).toBeInTheDocument();
  });

  it('uses custom placeholder when provided', () => {
    render(
      <AddTaskForm 
        onSubmit={mockOnSubmit} 
        placeholder="What needs to be done?" 
      />
    );

    expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument();
  });

  it('updates character count as user types', () => {
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    fireEvent.change(textarea, { target: { value: 'Test task' } });

    expect(screen.getByText('9/500')).toBeInTheDocument();
  });

  it('enables submit button when text is entered', () => {
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const submitButton = screen.getByRole('button', { name: /add task/i });
    const clearButton = screen.getByRole('button', { name: /clear/i });

    // Initially disabled
    expect(submitButton).toBeDisabled();
    expect(clearButton).toBeDisabled();

    // Type text
    fireEvent.change(textarea, { target: { value: 'Test task' } });

    // Should be enabled
    expect(submitButton).not.toBeDisabled();
    expect(clearButton).not.toBeDisabled();
  });

  it('calls onSubmit with trimmed description when form is submitted', async () => {
    mockOnSubmit.mockResolvedValue(undefined);
    
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const submitButton = screen.getByRole('button', { name: /add task/i });

    fireEvent.change(textarea, { target: { value: '  Test task  ' } });
    fireEvent.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith('Test task');
  });

  it('clears form after successful submission', async () => {
    mockOnSubmit.mockResolvedValue(undefined);
    
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const submitButton = screen.getByRole('button', { name: /add task/i });

    fireEvent.change(textarea, { target: { value: 'Test task' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(textarea).toHaveValue('');
      expect(screen.getByText('0/500')).toBeInTheDocument();
    });
  });

  it('shows validation error for empty description', async () => {
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const form = screen.getByRole('form');

    // Submit empty form
    fireEvent.submit(form);

    expect(screen.getByText('Task description is required')).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('shows validation error for description too long', async () => {
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const submitButton = screen.getByRole('button', { name: /add task/i });

    // Type more than 500 characters
    const longText = 'a'.repeat(501);
    fireEvent.change(textarea, { target: { value: longText } });
    fireEvent.click(submitButton);

    expect(screen.getByText('Task description must be less than 500 characters')).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('clears error when user starts typing', async () => {
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const form = screen.getByRole('form');

    // Trigger validation error
    fireEvent.submit(form);
    expect(screen.getByText('Task description is required')).toBeInTheDocument();

    // Start typing
    fireEvent.change(textarea, { target: { value: 'T' } });
    expect(screen.queryByText('Task description is required')).not.toBeInTheDocument();
  });

  it('clears form when clear button is clicked', async () => {
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const clearButton = screen.getByRole('button', { name: /clear/i });

    fireEvent.change(textarea, { target: { value: 'Test task' } });
    expect(textarea).toHaveValue('Test task');

    fireEvent.click(clearButton);
    expect(textarea).toHaveValue('');
    expect(screen.getByText('0/500')).toBeInTheDocument();
  });

  it('submits form with Ctrl+Enter keyboard shortcut', async () => {
    mockOnSubmit.mockResolvedValue(undefined);
    
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    
    fireEvent.change(textarea, { target: { value: 'Test task' } });
    fireEvent.keyDown(textarea, { key: 'Enter', ctrlKey: true });

    expect(mockOnSubmit).toHaveBeenCalledWith('Test task');
  });

  it('submits form with Cmd+Enter keyboard shortcut', async () => {
    mockOnSubmit.mockResolvedValue(undefined);
    
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    
    fireEvent.change(textarea, { target: { value: 'Test task' } });
    fireEvent.keyDown(textarea, { key: 'Enter', metaKey: true });

    expect(mockOnSubmit).toHaveBeenCalledWith('Test task');
  });

  it('shows loading state during submission', async () => {
    render(<AddTaskForm onSubmit={mockOnSubmit} isLoading={true} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const submitButton = screen.getByRole('button', { name: /adding.../i });
    const clearButton = screen.getByRole('button', { name: /clear/i });

    expect(textarea).toBeDisabled();
    expect(submitButton).toBeDisabled();
    expect(clearButton).toBeDisabled();
  });

  it('displays error from onSubmit rejection', async () => {
    mockOnSubmit.mockRejectedValue(new Error('Network error'));
    
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const submitButton = screen.getByRole('button', { name: /add task/i });

    fireEvent.change(textarea, { target: { value: 'Test task' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });

  it('displays generic error message when error has no message', async () => {
    mockOnSubmit.mockRejectedValue(new Error());
    
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const submitButton = screen.getByRole('button', { name: /add task/i });

    fireEvent.change(textarea, { target: { value: 'Test task' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Failed to create task')).toBeInTheDocument();
    });
  });

  it('prevents form submission during loading', async () => {
    let resolveSubmit: () => void;
    const submitPromise = new Promise<void>((resolve) => {
      resolveSubmit = resolve;
    });
    mockOnSubmit.mockReturnValue(submitPromise);
    
    render(<AddTaskForm onSubmit={mockOnSubmit} />);

    const textarea = screen.getByPlaceholderText('Enter task description...');
    const form = screen.getByRole('form');

    fireEvent.change(textarea, { target: { value: 'Test task' } });
    fireEvent.submit(form);

    // Try to submit again while loading - should be prevented by disabled state
    const submitButton = screen.getByRole('button', { name: /adding.../i });
    expect(submitButton).toBeDisabled();

    // Should only be called once
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);

    resolveSubmit!();
  });
});