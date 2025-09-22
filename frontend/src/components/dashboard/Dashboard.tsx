import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Project } from '../../services/api';
import ProjectList from '../projects/ProjectList';
import ProjectDetail from '../projects/ProjectDetail';
import ExportImport from '../common/ExportImport';
import ProjectTemplates from '../projects/ProjectTemplates';
import Analytics from '../analytics/Analytics';
import './Dashboard.css';

type DashboardView = 'projects' | 'project-detail' | 'export-import' | 'templates' | 'analytics';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [currentView, setCurrentView] = useState<DashboardView>('projects');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const handleProjectSelect = (project: Project) => {
    setSelectedProject(project);
    setCurrentView('project-detail');
  };

  const handleBackToProjects = () => {
    setCurrentView('projects');
    setSelectedProject(null);
  };

  const handleExportImportView = () => {
    setCurrentView('export-import');
  };

  const handleTemplatesView = () => {
    setCurrentView('templates');
  };

  const handleAnalyticsView = () => {
    setCurrentView('analytics');
  };

  const handleImportSuccess = () => {
    // Refresh projects view after successful import
    setCurrentView('projects');
  };

  const handleTemplateProjectCreated = () => {
    // Refresh projects view after template project creation
    setCurrentView('projects');
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
    }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'project-detail':
        return selectedProject ? (
          <ProjectDetail 
            projectId={selectedProject.id} 
            onBack={handleBackToProjects}
          />
        ) : (
          <div className="error-view">
            <p>Project not found</p>
            <button onClick={handleBackToProjects} className="btn btn-primary">
              Back to Projects
            </button>
          </div>
        );
      case 'export-import':
        return <ExportImport onImportSuccess={handleImportSuccess} />;
      case 'templates':
        return <ProjectTemplates onProjectCreated={handleTemplateProjectCreated} onClose={handleBackToProjects} />;
      case 'analytics':
        return <Analytics onClose={handleBackToProjects} />;
      case 'projects':
      default:
        return <ProjectList onProjectSelect={handleProjectSelect} />;
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="user-info">
            <h1>
              {currentView === 'project-detail' && selectedProject 
                ? `${selectedProject.name}` 
                : currentView === 'export-import'
                ? 'Data Management'
                : currentView === 'templates'
                ? 'Project Templates'
                : currentView === 'analytics'
                ? 'Analytics & Reports'
                : `Welcome back, ${user?.username}!`
              }
            </h1>
            <p className="user-email">
              {currentView === 'project-detail' 
                ? 'Project Management'
                : currentView === 'export-import'
                ? 'Export & Import Projects'
                : currentView === 'templates'
                ? 'Create Projects from Templates'
                : currentView === 'analytics'
                ? 'Productivity Insights & Statistics'
                : user?.email
              }
            </p>
          </div>
          <div className="header-actions">
            {currentView === 'project-detail' && (
              <button 
                className="nav-btn"
                onClick={handleBackToProjects}
                title="Back to Projects"
              >
                📋 All Projects
              </button>
            )}
            {currentView === 'export-import' && (
              <button 
                className="nav-btn"
                onClick={handleBackToProjects}
                title="Back to Projects"
              >
                📋 Back to Projects
              </button>
            )}
            {currentView === 'templates' && (
              <button 
                className="nav-btn"
                onClick={handleBackToProjects}
                title="Back to Projects"
              >
                📋 Back to Projects
              </button>
            )}
            {currentView === 'analytics' && (
              <button 
                className="nav-btn"
                onClick={handleBackToProjects}
                title="Back to Projects"
              >
                📋 Back to Projects
              </button>
            )}
            {currentView === 'projects' && (
              <>
                <button 
                  className="nav-btn"
                  onClick={handleAnalyticsView}
                  title="Analytics & Reports"
                >
                  📊 Analytics
                </button>
                <button 
                  className="nav-btn"
                  onClick={handleTemplatesView}
                  title="Project Templates"
                >
                  🏗️ Templates
                </button>
                <button 
                  className="nav-btn"
                  onClick={handleExportImportView}
                  title="Export/Import Data"
                >
                  📁 Data Management
                </button>
              </>
            )}
            <button 
              className="logout-btn"
              onClick={handleLogout}
              title="Logout"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        {renderCurrentView()}
      </main>
    </div>
  );
};

export default Dashboard;