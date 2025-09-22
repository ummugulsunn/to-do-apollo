import React, { useState, useEffect } from 'react';
import { Project, projectApi } from '../../services/api';
import ProjectCard from './ProjectCard';
import ProjectForm from './ProjectForm';
import './ProjectList.css';

interface ProjectListProps {
  onProjectSelect?: (project: Project) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ onProjectSelect }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await projectApi.getProjects();
      
      if (response.error) {
        setError(response.message || 'Failed to load projects');
      } else {
        setProjects(response.data?.projects || []);
      }
    } catch (err: any) {
      console.error('Error loading projects:', err);
      setError('Failed to load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = () => {
    setEditingProject(null);
    setShowForm(true);
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleDeleteProject = async (projectId: number) => {
    if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await projectApi.deleteProject(projectId);
      
      if (!response.error) {
        // Remove project from local state
        setProjects(prev => prev.filter(p => p.id !== projectId));
      }
      // Error handling is done by the API wrapper
    } catch (err: any) {
      console.error('Error deleting project:', err);
    }
  };

  const handleFormSubmit = async (name: string) => {
    try {
      if (editingProject) {
        // Update existing project
        const response = await projectApi.updateProject(editingProject.id, { name });
        if (!response.error && response.data) {
          setProjects(prev => 
            prev.map(p => p.id === editingProject.id ? response.data!.project : p)
          );
          // Close form on success
          setShowForm(false);
          setEditingProject(null);
        } else {
          throw new Error(response.message);
        }
      } else {
        // Create new project
        const response = await projectApi.createProject({ name });
        if (!response.error && response.data) {
          setProjects(prev => [response.data!.project, ...prev]);
          // Close form on success
          setShowForm(false);
          setEditingProject(null);
        } else {
          throw new Error(response.message);
        }
      }
    } catch (err: any) {
      // Let the form handle the error display
      throw err;
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingProject(null);
  };

  const handleProjectClick = (project: Project) => {
    if (onProjectSelect) {
      onProjectSelect(project);
    }
  };

  if (loading) {
    return (
      <div className="project-list-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="project-list-container">
      <div className="project-list-header">
        <h2>My Projects</h2>
        <button 
          className="btn btn-primary create-project-btn"
          onClick={handleCreateProject}
        >
          + Create Project
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={loadProjects} className="retry-btn">
            Retry
          </button>
        </div>
      )}

      {projects.length === 0 && !error ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No projects yet</h3>
          <p>Create your first project to start organizing your tasks.</p>
          <button 
            className="btn btn-primary"
            onClick={handleCreateProject}
          >
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={handleEditProject}
              onDelete={handleDeleteProject}
              onClick={handleProjectClick}
            />
          ))}
        </div>
      )}

      {showForm && (
        <ProjectForm
          project={editingProject}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  );
};

export default ProjectList;