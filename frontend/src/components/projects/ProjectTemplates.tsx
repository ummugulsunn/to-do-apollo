import React, { useState } from 'react';
import { projectApi, taskApi, CreateProjectRequest } from '../../services/api';
import './ProjectTemplates.css';

interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  tasks: {
    description: string;
    priority: 'high' | 'medium' | 'low';
    due_days?: number; // days from project creation
  }[];
}

interface ProjectTemplatesProps {
  onProjectCreated?: () => void;
  onClose?: () => void;
}

const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'web-development',
    name: 'Web Development Project',
    description: 'Complete web application development workflow',
    icon: '💻',
    category: 'Development',
    tasks: [
      { description: 'Set up development environment', priority: 'high' },
      { description: 'Create project structure and initial files', priority: 'high' },
      { description: 'Design database schema', priority: 'high', due_days: 3 },
      { description: 'Implement user authentication', priority: 'high', due_days: 7 },
      { description: 'Create responsive UI components', priority: 'medium', due_days: 10 },
      { description: 'Implement core functionality', priority: 'high', due_days: 14 },
      { description: 'Add data validation and error handling', priority: 'medium', due_days: 16 },
      { description: 'Write unit and integration tests', priority: 'medium', due_days: 18 },
      { description: 'Optimize performance', priority: 'medium', due_days: 20 },
      { description: 'Deploy to production', priority: 'high', due_days: 21 },
      { description: 'Monitor and fix bugs', priority: 'low', due_days: 30 }
    ]
  },
  {
    id: 'marketing-campaign',
    name: 'Marketing Campaign',
    description: 'Launch a comprehensive marketing campaign',
    icon: '📢',
    category: 'Marketing',
    tasks: [
      { description: 'Define target audience and goals', priority: 'high' },
      { description: 'Research competitors and market trends', priority: 'high', due_days: 2 },
      { description: 'Create campaign strategy and timeline', priority: 'high', due_days: 5 },
      { description: 'Design marketing materials', priority: 'medium', due_days: 8 },
      { description: 'Set up social media accounts', priority: 'medium', due_days: 7 },
      { description: 'Create content calendar', priority: 'medium', due_days: 10 },
      { description: 'Launch advertising campaigns', priority: 'high', due_days: 14 },
      { description: 'Monitor and analyze performance', priority: 'high', due_days: 21 },
      { description: 'Optimize campaigns based on data', priority: 'medium', due_days: 28 },
      { description: 'Generate final campaign report', priority: 'low', due_days: 35 }
    ]
  },
  {
    id: 'event-planning',
    name: 'Event Planning',
    description: 'Organize a successful event from start to finish',
    icon: '🎉',
    category: 'Events',
    tasks: [
      { description: 'Define event objectives and budget', priority: 'high' },
      { description: 'Choose event date and venue', priority: 'high', due_days: 7 },
      { description: 'Create guest list and send invitations', priority: 'high', due_days: 14 },
      { description: 'Plan menu and catering', priority: 'medium', due_days: 10 },
      { description: 'Arrange entertainment and activities', priority: 'medium', due_days: 12 },
      { description: 'Set up registration system', priority: 'medium', due_days: 15 },
      { description: 'Coordinate with vendors and suppliers', priority: 'high', due_days: 18 },
      { description: 'Prepare event materials and signage', priority: 'medium', due_days: 20 },
      { description: 'Execute event day logistics', priority: 'high', due_days: 21 },
      { description: 'Follow up with attendees and collect feedback', priority: 'low', due_days: 25 }
    ]
  },
  {
    id: 'product-launch',
    name: 'Product Launch',
    description: 'Launch a new product to market',
    icon: '🚀',
    category: 'Business',
    tasks: [
      { description: 'Finalize product features and specifications', priority: 'high' },
      { description: 'Complete product testing and quality assurance', priority: 'high', due_days: 5 },
      { description: 'Develop pricing strategy', priority: 'high', due_days: 7 },
      { description: 'Create product documentation', priority: 'medium', due_days: 10 },
      { description: 'Design packaging and branding materials', priority: 'medium', due_days: 12 },
      { description: 'Set up sales and distribution channels', priority: 'high', due_days: 15 },
      { description: 'Train sales and support teams', priority: 'medium', due_days: 18 },
      { description: 'Execute launch marketing campaign', priority: 'high', due_days: 21 },
      { description: 'Monitor initial sales and customer feedback', priority: 'high', due_days: 28 },
      { description: 'Iterate based on market response', priority: 'medium', due_days: 35 }
    ]
  },
  {
    id: 'content-creation',
    name: 'Content Creation Project',
    description: 'Create engaging content for digital platforms',
    icon: '✍️',
    category: 'Content',
    tasks: [
      { description: 'Research content topics and keywords', priority: 'high' },
      { description: 'Create content calendar and publishing schedule', priority: 'high', due_days: 3 },
      { description: 'Write blog posts and articles', priority: 'medium', due_days: 7 },
      { description: 'Create visual content and graphics', priority: 'medium', due_days: 10 },
      { description: 'Produce video content', priority: 'medium', due_days: 14 },
      { description: 'Optimize content for SEO', priority: 'medium', due_days: 16 },
      { description: 'Publish content across platforms', priority: 'high', due_days: 18 },
      { description: 'Engage with audience and respond to comments', priority: 'low', due_days: 21 },
      { description: 'Analyze content performance metrics', priority: 'medium', due_days: 28 },
      { description: 'Plan future content based on insights', priority: 'low', due_days: 30 }
    ]
  },
  {
    id: 'personal-goals',
    name: 'Personal Development Goals',
    description: 'Achieve personal growth and development objectives',
    icon: '🌱',
    category: 'Personal',
    tasks: [
      { description: 'Define specific, measurable goals', priority: 'high' },
      { description: 'Create action plan with milestones', priority: 'high', due_days: 2 },
      { description: 'Identify required resources and skills', priority: 'medium', due_days: 5 },
      { description: 'Start daily practice routine', priority: 'high', due_days: 7 },
      { description: 'Track progress weekly', priority: 'medium', due_days: 14 },
      { description: 'Seek feedback from mentors or peers', priority: 'medium', due_days: 21 },
      { description: 'Adjust strategy based on progress', priority: 'medium', due_days: 30 },
      { description: 'Celebrate milestone achievements', priority: 'low', due_days: 45 },
      { description: 'Reflect on lessons learned', priority: 'low', due_days: 60 },
      { description: 'Set next phase goals', priority: 'medium', due_days: 90 }
    ]
  }
];

const ProjectTemplates: React.FC<ProjectTemplatesProps> = ({ onProjectCreated, onClose }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate | null>(null);
  const [projectName, setProjectName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(PROJECT_TEMPLATES.map(t => t.category)))];
  const filteredTemplates = selectedCategory === 'All' 
    ? PROJECT_TEMPLATES 
    : PROJECT_TEMPLATES.filter(t => t.category === selectedCategory);

  const handleTemplateSelect = (template: ProjectTemplate) => {
    setSelectedTemplate(template);
    setProjectName(template.name);
  };

  const handleCreateProject = async () => {
    if (!selectedTemplate || !projectName.trim()) return;

    setIsCreating(true);
    try {
      // Create project
      const projectResponse = await projectApi.createProject({ name: projectName.trim() });
      
      if (projectResponse.error || !projectResponse.data?.project) {
        throw new Error(projectResponse.message || 'Failed to create project');
      }

      const projectId = projectResponse.data.project.id;

      // Create tasks from template
      const taskPromises = selectedTemplate.tasks.map(async (taskTemplate) => {
        let dueDate: string | undefined;
        
        if (taskTemplate.due_days) {
          const date = new Date();
          date.setDate(date.getDate() + taskTemplate.due_days);
          dueDate = date.toISOString();
        }

        return taskApi.createTask(projectId, {
          description: taskTemplate.description,
          priority: taskTemplate.priority,
          due_date: dueDate
        });
      });

      await Promise.all(taskPromises);

      // Reset form
      setSelectedTemplate(null);
      setProjectName('');
      
      if (onProjectCreated) {
        onProjectCreated();
      }
      
      if (onClose) {
        onClose();
      }
    } catch (error: any) {
      console.error('Failed to create project from template:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="project-templates">
      <div className="templates-header">
        <h3>🏗️ Project Templates</h3>
        <p>Choose a template to quickly create a project with predefined tasks</p>
        {onClose && (
          <button className="close-btn" onClick={onClose}>✕</button>
        )}
      </div>

      <div className="category-filter">
        <div className="category-buttons">
          {categories.map(category => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="templates-grid">
        {filteredTemplates.map(template => (
          <div
            key={template.id}
            className={`template-card ${selectedTemplate?.id === template.id ? 'selected' : ''}`}
            onClick={() => handleTemplateSelect(template)}
          >
            <div className="template-header">
              <span className="template-icon">{template.icon}</span>
              <div className="template-info">
                <h4>{template.name}</h4>
                <span className="template-category">{template.category}</span>
              </div>
            </div>
            <p className="template-description">{template.description}</p>
            <div className="template-stats">
              <span className="task-count">{template.tasks.length} tasks</span>
              <div className="priority-breakdown">
                <span className="priority-count high">
                  🔴 {template.tasks.filter(t => t.priority === 'high').length}
                </span>
                <span className="priority-count medium">
                  🟡 {template.tasks.filter(t => t.priority === 'medium').length}
                </span>
                <span className="priority-count low">
                  🟢 {template.tasks.filter(t => t.priority === 'low').length}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedTemplate && (
        <div className="template-preview">
          <h4>Preview: {selectedTemplate.name}</h4>
          <div className="project-name-input">
            <label htmlFor="project-name">Project Name:</label>
            <input
              id="project-name"
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Enter project name..."
              disabled={isCreating}
            />
          </div>
          
          <div className="tasks-preview">
            <h5>Tasks that will be created ({selectedTemplate.tasks.length}):</h5>
            <div className="tasks-list">
              {selectedTemplate.tasks.map((task, index) => (
                <div key={index} className="task-preview">
                  <span className={`priority-indicator ${task.priority}`}>
                    {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'}
                  </span>
                  <span className="task-description">{task.description}</span>
                  {task.due_days && (
                    <span className="due-indicator">📅 Due in {task.due_days} days</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="template-actions">
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedTemplate(null)}
              disabled={isCreating}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleCreateProject}
              disabled={isCreating || !projectName.trim()}
            >
              {isCreating ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectTemplates;
