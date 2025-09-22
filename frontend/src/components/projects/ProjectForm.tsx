import React, { useState, useEffect } from 'react';
import { Project } from '../../services/api';
import './ProjectForm.css';

interface ProjectFormProps {
  project?: Project | null;
  onSubmit: (name: string) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const ProjectForm: React.FC<ProjectFormProps> = ({
  project,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (project) {
      setName(project.name);
    } else {
      setName('');
    }
    setError('');
  }, [project]);

  const validateName = (projectName: string): string => {
    if (!projectName.trim()) {
      return 'Project name is required';
    }
    if (projectName.trim().length < 2) {
      return 'Project name must be at least 2 characters long';
    }
    if (projectName.trim().length > 200) {
      return 'Project name must be less than 200 characters';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedName = name.trim();
    const validationError = validateName(trimmedName);
    
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setError('');
      await onSubmit(trimmedName);
    } catch (err: any) {
      // Handle API errors
      if (err.response?.data?.details?.name) {
        setError(err.response.data.details.name);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('An error occurred while saving the project');
      }
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    
    // Clear error when user starts typing
    if (error) {
      setError('');
    }
  };

  return (
    <div className="project-form-overlay">
      <div className="project-form-modal">
        <div className="project-form-header">
          <h2>{project ? 'Edit Project' : 'Create New Project'}</h2>
          <button 
            className="close-btn" 
            onClick={onCancel}
            disabled={isLoading}
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="project-form">
          <div className="form-group">
            <label htmlFor="project-name">Project Name</label>
            <input
              id="project-name"
              type="text"
              value={name}
              onChange={handleNameChange}
              placeholder="Enter project name..."
              className={`form-input ${error ? 'error' : ''}`}
              disabled={isLoading}
              autoFocus
            />
            {error && <span className="error-message">{error}</span>}
          </div>
          
          <div className="form-actions">
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading || !name.trim()}
            >
              {isLoading ? 'Saving...' : (project ? 'Update Project' : 'Create Project')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;