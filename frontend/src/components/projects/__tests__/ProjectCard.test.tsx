import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProjectCard from '../ProjectCard';
import { Project } from '../../../services/api';

const mockProject: Project = {
  id: 1,
  name: 'Test Project',
  user_id: 1,
  task_count: 10,
  completed_task_count: 7,
  completion_percentage: 70,
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-15T10:00:00Z'
};

describe('ProjectCard', () => {
  it('renders project information correctly', () => {
    render(<ProjectCard project={mockProject} />);
    
    expect(screen.getByText('Test Project')).toBeInTheDocument();
    expect(screen.getByText('7 / 10 tasks completed')).toBeInTheDocument();
    expect(screen.getByText('70%')).toBeInTheDocument();
    expect(screen.getByText(/Created: 1\/15\/2024/)).toBeInTheDocument();
  });

  it('displays progress bar with correct width', () => {
    render(<ProjectCard project={mockProject} />);
    
    const progressFill = document.querySelector('.progress-fill');
    expect(progressFill).toHaveStyle('width: 70%');
  });

  it('calls onClick when card is clicked', () => {
    const mockOnClick = jest.fn();
    render(<ProjectCard project={mockProject} onClick={mockOnClick} />);
    
    fireEvent.click(screen.getByText('Test Project'));
    expect(mockOnClick).toHaveBeenCalledWith(mockProject);
  });

  it('calls onEdit when edit button is clicked', () => {
    const mockOnEdit = jest.fn();
    render(<ProjectCard project={mockProject} onEdit={mockOnEdit} />);
    
    const editButton = screen.getByTitle('Edit project');
    fireEvent.click(editButton);
    expect(mockOnEdit).toHaveBeenCalledWith(mockProject);
  });

  it('calls onDelete when delete button is clicked and confirmed', () => {
    const mockOnDelete = jest.fn();
    // Mock window.confirm to return true
    window.confirm = jest.fn(() => true);
    
    render(<ProjectCard project={mockProject} onDelete={mockOnDelete} />);
    
    const deleteButton = screen.getByTitle('Delete project');
    fireEvent.click(deleteButton);
    
    expect(window.confirm).toHaveBeenCalledWith(
      'Are you sure you want to delete "Test Project"? This will also delete all tasks in this project.'
    );
    expect(mockOnDelete).toHaveBeenCalledWith(1);
  });

  it('does not call onDelete when delete is cancelled', () => {
    const mockOnDelete = jest.fn();
    // Mock window.confirm to return false
    window.confirm = jest.fn(() => false);
    
    render(<ProjectCard project={mockProject} onDelete={mockOnDelete} />);
    
    const deleteButton = screen.getByTitle('Delete project');
    fireEvent.click(deleteButton);
    
    expect(window.confirm).toHaveBeenCalled();
    expect(mockOnDelete).not.toHaveBeenCalled();
  });

  it('does not render action buttons when handlers are not provided', () => {
    render(<ProjectCard project={mockProject} />);
    
    expect(screen.queryByTitle('Edit project')).not.toBeInTheDocument();
    expect(screen.queryByTitle('Delete project')).not.toBeInTheDocument();
  });

  it('prevents event propagation when action buttons are clicked', () => {
    const mockOnClick = jest.fn();
    const mockOnEdit = jest.fn();
    
    render(
      <ProjectCard 
        project={mockProject} 
        onClick={mockOnClick} 
        onEdit={mockOnEdit} 
      />
    );
    
    const editButton = screen.getByTitle('Edit project');
    fireEvent.click(editButton);
    
    expect(mockOnEdit).toHaveBeenCalled();
    expect(mockOnClick).not.toHaveBeenCalled();
  });

  it('handles project with zero tasks correctly', () => {
    const emptyProject: Project = {
      ...mockProject,
      task_count: 0,
      completed_task_count: 0,
      completion_percentage: 0
    };
    
    render(<ProjectCard project={emptyProject} />);
    
    expect(screen.getByText('0 / 0 tasks completed')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
    
    const progressFill = document.querySelector('.progress-fill');
    expect(progressFill).toHaveStyle('width: 0%');
  });

  it('handles project with 100% completion correctly', () => {
    const completedProject: Project = {
      ...mockProject,
      task_count: 5,
      completed_task_count: 5,
      completion_percentage: 100
    };
    
    render(<ProjectCard project={completedProject} />);
    
    expect(screen.getByText('5 / 5 tasks completed')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    
    const progressFill = document.querySelector('.progress-fill');
    expect(progressFill).toHaveStyle('width: 100%');
  });
});