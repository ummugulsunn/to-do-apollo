import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import ProjectForm from '../ProjectForm';
import { Project } from '../../../services/api';

const mockProject: Project = {
  id: 1,
  name: 'Test Project',
  user_id: 1,
  task_count: 5,
  completed_task_count: 3,
  completion_percentage: 60,
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-15T10:00:00Z'
};

describe('ProjectForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders create form correctly', () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    expect(screen.getByText('Create New Project')).toBeInTheDocument();
    expect(screen.getByLabelText('Project Name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter project name...')).toBeInTheDocument();
    expect(screen.getByText('Create Project')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('renders edit form correctly', () => {
    render(
      <ProjectForm 
        project={mockProject}
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    expect(screen.getByText('Edit Project')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Project')).toBeInTheDocument();
    expect(screen.getByText('Update Project')).toBeInTheDocument();
  });

  it('validates required field', async () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    // Submit button should be disabled when input is empty
    const submitButton = screen.getByText('Create Project');
    expect(submitButton).toBeDisabled();
    
    // Try to submit the form directly
    const form = document.querySelector('form');
    fireEvent.submit(form!);
    
    await waitFor(() => {
      expect(screen.getByText('Project name is required')).toBeInTheDocument();
    });
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('validates minimum length', async () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const input = screen.getByLabelText('Project Name');
    await userEvent.type(input, 'A');
    
    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Project name must be at least 2 characters long')).toBeInTheDocument();
    });
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('validates maximum length', async () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const input = screen.getByLabelText('Project Name');
    const longName = 'A'.repeat(201);
    await userEvent.type(input, longName);
    
    const form = document.querySelector('form');
    fireEvent.submit(form!);
    
    await waitFor(() => {
      expect(screen.getByText('Project name must be less than 200 characters')).toBeInTheDocument();
    });
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('trims whitespace from input', async () => {
    mockOnSubmit.mockResolvedValue(undefined);
    
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const input = screen.getByLabelText('Project Name');
    await userEvent.type(input, '  Valid Project Name  ');
    
    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith('Valid Project Name');
    });
  });

  it('calls onSubmit with valid data', async () => {
    mockOnSubmit.mockResolvedValue(undefined);
    
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const input = screen.getByLabelText('Project Name');
    await userEvent.type(input, 'New Project');
    
    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith('New Project');
    });
  });

  it('calls onCancel when cancel button is clicked', () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);
    
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('calls onCancel when close button is clicked', () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const closeButton = screen.getByText('×');
    fireEvent.click(closeButton);
    
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('disables form when loading', () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
        isLoading={true}
      />
    );
    
    expect(screen.getByLabelText('Project Name')).toBeDisabled();
    expect(screen.getByText('Saving...')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeDisabled();
  });

  it('disables submit button when input is empty', () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const submitButton = screen.getByText('Create Project');
    expect(submitButton).toBeDisabled();
  });

  it('enables submit button when input has valid text', async () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const input = screen.getByLabelText('Project Name');
    await userEvent.type(input, 'Valid Name');
    
    const submitButton = screen.getByText('Create Project');
    expect(submitButton).not.toBeDisabled();
  });

  it('clears error when user starts typing', async () => {
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    // Trigger validation error by submitting form directly
    const form = document.querySelector('form');
    fireEvent.submit(form!);
    
    await waitFor(() => {
      expect(screen.getByText('Project name is required')).toBeInTheDocument();
    });
    
    // Start typing to clear error
    const input = screen.getByLabelText('Project Name');
    await userEvent.type(input, 'A');
    
    await waitFor(() => {
      expect(screen.queryByText('Project name is required')).not.toBeInTheDocument();
    });
  });

  it('handles API errors correctly', async () => {
    const apiError = {
      response: {
        data: {
          message: 'Project name already exists',
          details: {
            name: 'A project with this name already exists'
          }
        }
      }
    };
    mockOnSubmit.mockRejectedValue(apiError);
    
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const input = screen.getByLabelText('Project Name');
    await userEvent.type(input, 'Existing Project');
    
    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('A project with this name already exists')).toBeInTheDocument();
    });
  });

  it('handles generic API errors', async () => {
    const apiError = {
      response: {
        data: {
          message: 'Server error'
        }
      }
    };
    mockOnSubmit.mockRejectedValue(apiError);
    
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const input = screen.getByLabelText('Project Name');
    await userEvent.type(input, 'Valid Project');
    
    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument();
    });
  });

  it('handles network errors', async () => {
    const networkError = new Error('Network error');
    mockOnSubmit.mockRejectedValue(networkError);
    
    render(
      <ProjectForm 
        onSubmit={mockOnSubmit} 
        onCancel={mockOnCancel} 
      />
    );
    
    const input = screen.getByLabelText('Project Name');
    await userEvent.type(input, 'Valid Project');
    
    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('An error occurred while saving the project')).toBeInTheDocument();
    });
  });
});