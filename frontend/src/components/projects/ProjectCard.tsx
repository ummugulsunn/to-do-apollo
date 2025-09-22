import React from 'react';
import { Project } from '../../services/api';
import './ProjectCard.css';

interface ProjectCardProps {
  project: Project;
  onEdit?: (project: Project) => void;
  onDelete?: (projectId: number) => void;
  onClick?: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ 
  project, 
  onEdit, 
  onDelete, 
  onClick 
}) => {
  const handleCardClick = () => {
    if (onClick) {
      onClick(project);
    }
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(project);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete && window.confirm(`Are you sure you want to delete "${project.name}"? This will also delete all tasks in this project.`)) {
      onDelete(project.id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="project-card" onClick={handleCardClick}>
      <div className="project-card-header">
        <h3 className="project-name">{project.name}</h3>
        <div className="project-actions">
          {onEdit && (
            <button 
              className="action-btn edit-btn" 
              onClick={handleEditClick}
              title="Edit project"
            >
              ✏️
            </button>
          )}
          {onDelete && (
            <button 
              className="action-btn delete-btn" 
              onClick={handleDeleteClick}
              title="Delete project"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
      
      <div className="project-stats">
        <div className="task-summary">
          <span className="task-count">
            {project.completed_task_count} / {project.task_count} tasks completed
          </span>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${project.completion_percentage}%` }}
            />
          </div>
          <span className="completion-percentage">
            {project.completion_percentage}%
          </span>
        </div>
      </div>
      
      <div className="project-footer">
        <span className="created-date">
          Created: {formatDate(project.created_at)}
        </span>
      </div>
    </div>
  );
};

export default ProjectCard;