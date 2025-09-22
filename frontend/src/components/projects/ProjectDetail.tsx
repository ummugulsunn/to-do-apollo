import React, { useState, useEffect, useCallback } from 'react';
import { Project, projectApi } from '../../services/api';
import TaskList from '../tasks/TaskList';
import './ProjectDetail.css';

interface ProjectDetailProps {
  projectId: number;
  onBack: () => void;
}

const ProjectDetail: React.FC<ProjectDetailProps> = ({ projectId, onBack }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProject = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await projectApi.getProject(projectId);
      
      if (response.error) {
        setError(response.message || 'Failed to load project');
      } else {
        setProject(response.data?.project || null);
      }
    } catch (err: any) {
      console.error('Error loading project:', err);
      setError('Failed to load project. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const handleTaskCountChange = (totalTasks: number, completedTasks: number) => {
    if (project) {
      setProject(prev => prev ? {
        ...prev,
        task_count: totalTasks,
        completed_task_count: completedTasks,
        completion_percentage: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      } : null);
    }
  };

  if (loading) {
    return (
      <div className="project-detail-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading project...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="project-detail-container">
        <div className="error-state">
          <h2>Error</h2>
          <p>{error || 'Project not found'}</p>
          <button onClick={onBack} className="btn btn-secondary">
            ← Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="project-detail-container">
      <div className="project-detail-header">
        <button onClick={onBack} className="back-btn" title="Back to projects">
          ← Back
        </button>
        <div className="project-info">
          <h1>{project.name}</h1>
          <div className="project-stats-detailed">
            <div className="stat-item">
              <span className="stat-value">{project.task_count}</span>
              <span className="stat-label">Total Tasks</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{project.completed_task_count}</span>
              <span className="stat-label">Completed</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{project.task_count - project.completed_task_count}</span>
              <span className="stat-label">Remaining</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{project.completion_percentage}%</span>
              <span className="stat-label">Progress</span>
            </div>
          </div>
          <div className="progress-bar-large">
            <div 
              className="progress-fill" 
              style={{ width: `${project.completion_percentage}%` }}
            />
          </div>
        </div>
      </div>

      <div className="project-detail-content">
        <TaskList 
          projectId={project.id}
          projectName={project.name}
          onTaskCountChange={handleTaskCountChange}
        />
      </div>
    </div>
  );
};

export default ProjectDetail;
