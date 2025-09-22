import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TaskList from '../TaskList';
import { taskApi, Task } from '../../../services/api';

// Mock the API
jest.mock('../../../services/api', () => ({
  taskApi: {
    getProjectTasks: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
  },
}));

const mockTaskApi = taskApi as jest.Mocked<typeof taskApi>;

// Mock task data
const mockTasks: Task[] = [
  {
    id: 1,
    description: 'Pending task 1',
    is_completed: false,
    project_id: 1,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
  },
  {
    id: 2,
    description: 'Completed task 1',
    is_completed: true,
    project_id: 1,
    created_at: '2023-01-02T00:00:00Z',
    updated_at: '2023-01-02T00:00:00Z',
  },
  {
    id: 3,
    description: 'Pending task 2',
    is_completed: false,
    project_id: 1,
    created_at: '2023-01-03T00:00:00Z',
    updated_at: '2023-01-03T00:00:00Z',
  },
];

describe('TaskList', () => {
  const mockOnTaskCountChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    mockTaskApi.getProjectTasks.mockReturnValue(new Promise(() => {})); // Never resolves
    
    render(<TaskList projectId={1} />);

    expect(screen.getByText('Loading tasks...')).toBeInTheDocument();
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('loads and displays tasks on mount', async () => {
    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: mockTasks,
        count: mockTasks.length,
        project: { id: 1, name: 'Test Project' }
      }
    });

    render(<TaskList projectId={1} projectName="Test Project" />);

    await waitFor(() => {
      expect(screen.getByText('Tasks for Test Project')).toBeInTheDocument();
    });

    expect(screen.getByText('1 / 3 completed')).toBeInTheDocument();
    expect(screen.getByText('33%')).toBeInTheDocument();
    expect(screen.getByText('Pending Tasks (2)')).toBeInTheDocument();
    expect(screen.getByText('Completed Tasks (1)')).toBeInTheDocument();
    expect(screen.getByText('Pending task 1')).toBeInTheDocument();
    expect(screen.getByText('Completed task 1')).toBeInTheDocument();
    expect(screen.getByText('Pending task 2')).toBeInTheDocument();
  });

  it('calls onTaskCountChange when tasks are loaded', async () => {
    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: mockTasks,
        count: mockTasks.length,
        project: { id: 1, name: 'Test Project' }
      }
    });

    render(
      <TaskList 
        projectId={1} 
        onTaskCountChange={mockOnTaskCountChange} 
      />
    );

    await waitFor(() => {
      expect(mockOnTaskCountChange).toHaveBeenCalledWith(3, 1);
    });
  });

  it('displays empty state when no tasks exist', async () => {
    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: [],
        count: 0,
        project: { id: 1, name: 'Test Project' }
      }
    });

    render(<TaskList projectId={1} />);

    await waitFor(() => {
      expect(screen.getByText('No tasks yet. Add your first task above!')).toBeInTheDocument();
    });

    expect(screen.getByText('0 / 0 completed')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('displays error state when loading fails', async () => {
    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: true,
      message: 'Failed to load tasks',
    });

    render(<TaskList projectId={1} />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load tasks')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('retries loading when retry button is clicked', async () => {
    mockTaskApi.getProjectTasks
      .mockResolvedValueOnce({
        error: true,
        message: 'Failed to load tasks',
      })
      .mockResolvedValueOnce({
        error: false,
        message: 'Success',
        data: {
          tasks: mockTasks,
          count: mockTasks.length,
          project: { id: 1, name: 'Test Project' }
        }
      });

    render(<TaskList projectId={1} />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load tasks')).toBeInTheDocument();
    });

    const retryButton = screen.getByRole('button', { name: /retry/i });
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('Pending Tasks (2)')).toBeInTheDocument();
    });

    expect(mockTaskApi.getProjectTasks).toHaveBeenCalledTimes(2);
  });

  it('creates new task when form is submitted', async () => {
    const newTask: Task = {
      id: 4,
      description: 'New task',
      is_completed: false,
      project_id: 1,
      created_at: '2023-01-04T00:00:00Z',
      updated_at: '2023-01-04T00:00:00Z',
    };

    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: mockTasks,
        count: mockTasks.length,
        project: { id: 1, name: 'Test Project' }
      }
    });

    mockTaskApi.createTask.mockResolvedValue({
      error: false,
      message: 'Task created',
      data: { task: newTask }
    });

    render(<TaskList projectId={1} onTaskCountChange={mockOnTaskCountChange} />);

    await waitFor(() => {
      expect(screen.getByText('Pending Tasks (2)')).toBeInTheDocument();
    });

    const textarea = screen.getByPlaceholderText('What needs to be done?');
    const submitButton = screen.getByRole('button', { name: /add task/i });

    fireEvent.change(textarea, { target: { value: 'New task' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('New task')).toBeInTheDocument();
    });

    expect(mockTaskApi.createTask).toHaveBeenCalledWith(1, { description: 'New task' });
    
    // Wait for the task count to be updated
    await waitFor(() => {
      expect(mockOnTaskCountChange).toHaveBeenLastCalledWith(4, 1);
    });
  });

  it('toggles task status when checkbox is clicked', async () => {
    const updatedTask: Task = {
      ...mockTasks[0],
      is_completed: true,
      updated_at: '2023-01-04T00:00:00Z',
    };

    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: mockTasks,
        count: mockTasks.length,
        project: { id: 1, name: 'Test Project' }
      }
    });

    mockTaskApi.updateTask.mockResolvedValue({
      error: false,
      message: 'Task updated',
      data: { task: updatedTask }
    });

    render(<TaskList projectId={1} onTaskCountChange={mockOnTaskCountChange} />);

    await waitFor(() => {
      expect(screen.getByText('Pending task 1')).toBeInTheDocument();
    });

    const checkbox = screen.getAllByTitle('Mark as completed')[0];
    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(mockTaskApi.updateTask).toHaveBeenCalledWith(1, { is_completed: true });
    });

    // Wait for the task count to be updated
    await waitFor(() => {
      expect(mockOnTaskCountChange).toHaveBeenLastCalledWith(3, 2);
    });
  });

  it('deletes task when delete button is clicked', async () => {
    // Mock window.confirm
    const originalConfirm = window.confirm;
    window.confirm = jest.fn(() => true);

    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: mockTasks,
        count: mockTasks.length,
        project: { id: 1, name: 'Test Project' }
      }
    });

    mockTaskApi.deleteTask.mockResolvedValue({
      error: false,
      message: 'Task deleted',
    });

    render(<TaskList projectId={1} onTaskCountChange={mockOnTaskCountChange} />);

    await waitFor(() => {
      expect(screen.getByText('Pending task 1')).toBeInTheDocument();
    });

    const deleteButton = screen.getAllByTitle('Delete task')[0];
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(mockTaskApi.deleteTask).toHaveBeenCalledWith(1);
    });

    // Wait for the task count to be updated
    await waitFor(() => {
      expect(mockOnTaskCountChange).toHaveBeenLastCalledWith(2, 1);
    });

    // Restore original confirm
    window.confirm = originalConfirm;
  });

  it('reloads tasks when projectId changes', async () => {
    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: mockTasks,
        count: mockTasks.length,
        project: { id: 1, name: 'Test Project' }
      }
    });

    const { rerender } = render(<TaskList projectId={1} />);

    await waitFor(() => {
      expect(mockTaskApi.getProjectTasks).toHaveBeenCalledWith(1);
    });

    // Change projectId
    rerender(<TaskList projectId={2} />);

    await waitFor(() => {
      expect(mockTaskApi.getProjectTasks).toHaveBeenCalledWith(2);
    });

    expect(mockTaskApi.getProjectTasks).toHaveBeenCalledTimes(2);
  });

  it('handles API errors gracefully', async () => {
    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: mockTasks,
        count: mockTasks.length,
        project: { id: 1, name: 'Test Project' }
      }
    });

    mockTaskApi.createTask.mockResolvedValue({
      error: true,
      message: 'Failed to create task',
    });

    render(<TaskList projectId={1} />);

    await waitFor(() => {
      expect(screen.getByText('Pending Tasks (2)')).toBeInTheDocument();
    });

    const textarea = screen.getByPlaceholderText('What needs to be done?');
    const submitButton = screen.getByRole('button', { name: /add task/i });

    fireEvent.change(textarea, { target: { value: 'New task' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Failed to create task')).toBeInTheDocument();
    });
  });

  it('calculates completion percentage correctly', async () => {
    const tasksWithDifferentCompletion: Task[] = [
      { ...mockTasks[0], is_completed: true },
      { ...mockTasks[1], is_completed: true },
      { ...mockTasks[2], is_completed: false },
    ];

    mockTaskApi.getProjectTasks.mockResolvedValue({
      error: false,
      message: 'Success',
      data: {
        tasks: tasksWithDifferentCompletion,
        count: tasksWithDifferentCompletion.length,
        project: { id: 1, name: 'Test Project' }
      }
    });

    render(<TaskList projectId={1} />);

    await waitFor(() => {
      expect(screen.getByText('2 / 3 completed')).toBeInTheDocument();
      expect(screen.getByText('67%')).toBeInTheDocument();
    });
  });
});