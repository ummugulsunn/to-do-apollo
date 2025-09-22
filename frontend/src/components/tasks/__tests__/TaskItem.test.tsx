import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TaskItem from '../TaskItem';
import { Task } from '../../../services/api';

// Mock task data
const mockTask: Task = {
  id: 1,
  description: 'Test task description',
  is_completed: false,
  project_id: 1,
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
};

const mockCompletedTask: Task = {
  ...mockTask,
  id: 2,
  is_completed: true,
  updated_at: '2023-01-02T00:00:00Z',
};

describe('TaskItem', () => {
  const mockOnToggleStatus = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnEdit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders task with correct content', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
      />
    );

    expect(screen.getByText('Test task description')).toBeInTheDocument();
    expect(screen.getByText(/Created: 1\/1\/2023/)).toBeInTheDocument();
  });

  it('displays pending task correctly', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
      />
    );

    const checkbox = screen.getByTitle('Mark as completed');
    expect(checkbox).toHaveTextContent('○');
    expect(checkbox).not.toHaveClass('checked');
    
    const taskItem = screen.getByText('Test task description').closest('.task-item');
    expect(taskItem).toHaveClass('pending');
    expect(taskItem).not.toHaveClass('completed');
  });

  it('displays completed task correctly', () => {
    render(
      <TaskItem
        task={mockCompletedTask}
        onToggleStatus={mockOnToggleStatus}
      />
    );

    const checkbox = screen.getByTitle('Mark as pending');
    expect(checkbox).toHaveTextContent('✓');
    expect(checkbox).toHaveClass('checked');
    
    const taskItem = screen.getByText('Test task description').closest('.task-item');
    expect(taskItem).toHaveClass('completed');
    
    const description = screen.getByText('Test task description');
    expect(description).toHaveClass('completed-text');
  });

  it('shows updated date when different from created date', () => {
    render(
      <TaskItem
        task={mockCompletedTask}
        onToggleStatus={mockOnToggleStatus}
      />
    );

    expect(screen.getByText(/Created: 1\/1\/2023/)).toBeInTheDocument();
    expect(screen.getByText(/Updated: 1\/2\/2023/)).toBeInTheDocument();
  });

  it('calls onToggleStatus when checkbox is clicked', async () => {
    mockOnToggleStatus.mockResolvedValue(undefined);
    
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
      />
    );

    const checkbox = screen.getByTitle('Mark as completed');
    fireEvent.click(checkbox);

    expect(mockOnToggleStatus).toHaveBeenCalledWith(1, true);
  });

  it('shows loading state during status update', async () => {
    let resolveToggle: () => void;
    const togglePromise = new Promise<void>((resolve) => {
      resolveToggle = resolve;
    });
    mockOnToggleStatus.mockReturnValue(togglePromise);
    
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
      />
    );

    const checkbox = screen.getByTitle('Mark as completed');
    fireEvent.click(checkbox);

    expect(checkbox).toHaveTextContent('⏳');
    expect(checkbox).toBeDisabled();

    resolveToggle!();
    await waitFor(() => {
      expect(checkbox).not.toBeDisabled();
    });
  });

  it('renders edit button when onEdit is provided', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
        onEdit={mockOnEdit}
      />
    );

    const editButton = screen.getByTitle('Edit task');
    expect(editButton).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
        onEdit={mockOnEdit}
      />
    );

    const editButton = screen.getByTitle('Edit task');
    fireEvent.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockTask);
  });

  it('renders delete button when onDelete is provided', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
        onDelete={mockOnDelete}
      />
    );

    const deleteButton = screen.getByTitle('Delete task');
    expect(deleteButton).toBeInTheDocument();
  });

  it('shows confirmation dialog and calls onDelete when delete button is clicked', () => {
    // Mock window.confirm
    const originalConfirm = window.confirm;
    window.confirm = jest.fn(() => true);
    
    mockOnDelete.mockResolvedValue(undefined);
    
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
        onDelete={mockOnDelete}
      />
    );

    const deleteButton = screen.getByTitle('Delete task');
    fireEvent.click(deleteButton);

    expect(window.confirm).toHaveBeenCalledWith(
      'Are you sure you want to delete this task: "Test task description"?'
    );
    expect(mockOnDelete).toHaveBeenCalledWith(1);
    
    // Restore original confirm
    window.confirm = originalConfirm;
  });

  it('does not call onDelete when confirmation is cancelled', () => {
    // Mock window.confirm to return false
    const originalConfirm = window.confirm;
    window.confirm = jest.fn(() => false);
    
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
        onDelete={mockOnDelete}
      />
    );

    const deleteButton = screen.getByTitle('Delete task');
    fireEvent.click(deleteButton);

    expect(window.confirm).toHaveBeenCalled();
    expect(mockOnDelete).not.toHaveBeenCalled();
    
    // Restore original confirm
    window.confirm = originalConfirm;
  });

  it('handles toggle status error gracefully', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockOnToggleStatus.mockRejectedValue(new Error('Network error'));
    
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
      />
    );

    const checkbox = screen.getByTitle('Mark as completed');
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith('Failed to update task status:', expect.any(Error));
    });

    consoleError.mockRestore();
  });

  it('prevents multiple simultaneous status updates', async () => {
    let resolveToggle: () => void;
    const togglePromise = new Promise<void>((resolve) => {
      resolveToggle = resolve;
    });
    mockOnToggleStatus.mockReturnValue(togglePromise);
    
    render(
      <TaskItem
        task={mockTask}
        onToggleStatus={mockOnToggleStatus}
      />
    );

    const checkbox = screen.getByTitle('Mark as completed');
    
    // Click multiple times rapidly
    fireEvent.click(checkbox);
    fireEvent.click(checkbox);
    fireEvent.click(checkbox);

    // Should only be called once
    expect(mockOnToggleStatus).toHaveBeenCalledTimes(1);

    resolveToggle!();
    await waitFor(() => {
      expect(checkbox).not.toBeDisabled();
    });
  });
});