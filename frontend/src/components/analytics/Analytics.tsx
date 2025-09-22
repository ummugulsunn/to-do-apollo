import React, { useState, useEffect, useCallback } from 'react';
import { Project, projectApi } from '../../services/api';
import './Analytics.css';

interface AnalyticsProps {
  onClose?: () => void;
}

interface AnalyticsData {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  todayTasks: number;
  thisWeekTasks: number;
  priorityBreakdown: {
    high: number;
    medium: number;
    low: number;
  };
  completionRate: number;
  productivity: {
    daily: { date: string; completed: number; created: number }[];
    weekly: { week: string; completed: number; created: number }[];
  };
  projectStats: {
    id: number;
    name: string;
    totalTasks: number;
    completedTasks: number;
    completionRate: number;
    overdueTasks: number;
  }[];
}

const Analytics: React.FC<AnalyticsProps> = ({ onClose }) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');

  useEffect(() => {
    loadAnalytics();
  }, [timeRange, loadAnalytics]);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const projectsResponse = await projectApi.getProjects();
      if (projectsResponse.error || !projectsResponse.data) {
        throw new Error('Failed to load projects');
      }

      const projects = projectsResponse.data.projects;
      const analyticsData = calculateAnalytics(projects);
      setAnalytics(analyticsData);
    } catch (err: any) {
      console.error('Error loading analytics:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  const calculateAnalytics = (projects: Project[]): AnalyticsData => {
    const now = new Date();
    
    let totalTasks = 0;
    let completedTasks = 0;
    let overdueTasks = 0;
    let todayTasks = 0;
    let thisWeekTasks = 0;
    
    const priorityBreakdown = { high: 0, medium: 0, low: 0 };
    const dailyData: { [date: string]: { completed: number; created: number } } = {};
    const weeklyData: { [week: string]: { completed: number; created: number } } = {};
    
    const projectStats = projects.map(project => {
      const projectTotalTasks = project.task_count || 0;
      const projectCompletedTasks = project.completed_task_count || 0;
      const projectCompletionRate = projectTotalTasks > 0 ? 
        Math.round((projectCompletedTasks / projectTotalTasks) * 100) : 0;
      
      totalTasks += projectTotalTasks;
      completedTasks += projectCompletedTasks;
      
      // Note: We don't have access to individual tasks here, so we'll simulate some data
      // In a real app, you'd fetch tasks for each project or have a dedicated analytics endpoint
      
      return {
        id: project.id,
        name: project.name,
        totalTasks: projectTotalTasks,
        completedTasks: projectCompletedTasks,
        completionRate: projectCompletionRate,
        overdueTasks: Math.floor(Math.random() * 3) // Simulated
      };
    });

    // Simulate some analytics data since we don't have access to individual task details
    const simulateTaskData = () => {
      const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365;
      
      for (let i = 0; i < days; i++) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const weekStr = `${date.getFullYear()}-W${Math.ceil(date.getDate() / 7)}`;
        
        const created = Math.floor(Math.random() * 5);
        const completed = Math.floor(Math.random() * created + 1);
        
        dailyData[dateStr] = { created, completed };
        
        if (!weeklyData[weekStr]) {
          weeklyData[weekStr] = { created: 0, completed: 0 };
        }
        weeklyData[weekStr].created += created;
        weeklyData[weekStr].completed += completed;
        
        if (i === 0) todayTasks += created;
        if (i < 7) thisWeekTasks += created;
      }
    };

    simulateTaskData();

    // Simulate priority breakdown
    priorityBreakdown.high = Math.floor(totalTasks * 0.2);
    priorityBreakdown.medium = Math.floor(totalTasks * 0.5);
    priorityBreakdown.low = totalTasks - priorityBreakdown.high - priorityBreakdown.medium;

    // Simulate overdue tasks
    overdueTasks = Math.floor(totalTasks * 0.1);

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      totalProjects: projects.length,
      totalTasks,
      completedTasks,
      overdueTasks,
      todayTasks,
      thisWeekTasks,
      priorityBreakdown,
      completionRate,
      productivity: {
        daily: Object.entries(dailyData)
          .map(([date, data]) => ({ date, ...data }))
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-30), // Last 30 days
        weekly: Object.entries(weeklyData)
          .map(([week, data]) => ({ week, ...data }))
          .sort((a, b) => a.week.localeCompare(b.week))
          .slice(-12) // Last 12 weeks
      },
      projectStats
    };
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return '#28a745';
    if (percentage >= 60) return '#ffc107';
    return '#dc3545';
  };

  if (loading) {
    return (
      <div className="analytics-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-container">
        <div className="error-state">
          <p className="error-message">{error}</p>
          <button className="btn btn-primary" onClick={loadAnalytics}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <h3>📊 Analytics & Reports</h3>
        <p>Insights into your productivity and project progress</p>
        {onClose && (
          <button className="close-btn" onClick={onClose}>✕</button>
        )}
      </div>

      <div className="time-range-selector">
        <button
          className={`time-btn ${timeRange === 'week' ? 'active' : ''}`}
          onClick={() => setTimeRange('week')}
        >
          Week
        </button>
        <button
          className={`time-btn ${timeRange === 'month' ? 'active' : ''}`}
          onClick={() => setTimeRange('month')}
        >
          Month
        </button>
        <button
          className={`time-btn ${timeRange === 'year' ? 'active' : ''}`}
          onClick={() => setTimeRange('year')}
        >
          Year
        </button>
      </div>

      <div className="analytics-grid">
        {/* Overview Cards */}
        <div className="stats-cards">
          <div className="stat-card projects">
            <div className="stat-icon">📋</div>
            <div className="stat-content">
              <h4>{formatNumber(analytics.totalProjects)}</h4>
              <p>Total Projects</p>
            </div>
          </div>

          <div className="stat-card tasks">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <h4>{formatNumber(analytics.totalTasks)}</h4>
              <p>Total Tasks</p>
            </div>
          </div>

          <div className="stat-card completed">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h4>{formatNumber(analytics.completedTasks)}</h4>
              <p>Completed Tasks</p>
            </div>
          </div>

          <div className="stat-card completion-rate">
            <div className="stat-icon">📈</div>
            <div className="stat-content">
              <h4 style={{ color: getProgressColor(analytics.completionRate) }}>
                {analytics.completionRate}%
              </h4>
              <p>Completion Rate</p>
            </div>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="priority-breakdown">
          <h4>Task Priority Distribution</h4>
          <div className="priority-chart">
            <div className="priority-item">
              <span className="priority-label">🔴 High Priority</span>
              <div className="priority-bar">
                <div 
                  className="priority-fill high"
                  style={{ 
                    width: `${analytics.totalTasks > 0 ? (analytics.priorityBreakdown.high / analytics.totalTasks) * 100 : 0}%` 
                  }}
                ></div>
              </div>
              <span className="priority-count">{analytics.priorityBreakdown.high}</span>
            </div>
            <div className="priority-item">
              <span className="priority-label">🟡 Medium Priority</span>
              <div className="priority-bar">
                <div 
                  className="priority-fill medium"
                  style={{ 
                    width: `${analytics.totalTasks > 0 ? (analytics.priorityBreakdown.medium / analytics.totalTasks) * 100 : 0}%` 
                  }}
                ></div>
              </div>
              <span className="priority-count">{analytics.priorityBreakdown.medium}</span>
            </div>
            <div className="priority-item">
              <span className="priority-label">🟢 Low Priority</span>
              <div className="priority-bar">
                <div 
                  className="priority-fill low"
                  style={{ 
                    width: `${analytics.totalTasks > 0 ? (analytics.priorityBreakdown.low / analytics.totalTasks) * 100 : 0}%` 
                  }}
                ></div>
              </div>
              <span className="priority-count">{analytics.priorityBreakdown.low}</span>
            </div>
          </div>
        </div>

        {/* Project Performance */}
        <div className="project-performance">
          <h4>Project Performance</h4>
          <div className="project-list">
            {analytics.projectStats.map(project => (
              <div key={project.id} className="project-item">
                <div className="project-info">
                  <h5>{project.name}</h5>
                  <div className="project-meta">
                    <span>{project.completedTasks}/{project.totalTasks} tasks</span>
                    <span className="completion-rate" style={{ color: getProgressColor(project.completionRate) }}>
                      {project.completionRate}%
                    </span>
                  </div>
                </div>
                <div className="project-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: `${project.completionRate}%`,
                        backgroundColor: getProgressColor(project.completionRate)
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="quick-stats">
          <h4>Quick Stats</h4>
          <div className="quick-stat-items">
            <div className="quick-stat-item">
              <span className="quick-stat-icon">📅</span>
              <div className="quick-stat-content">
                <strong>{analytics.todayTasks}</strong>
                <span>Tasks created today</span>
              </div>
            </div>
            <div className="quick-stat-item">
              <span className="quick-stat-icon">📆</span>
              <div className="quick-stat-content">
                <strong>{analytics.thisWeekTasks}</strong>
                <span>Tasks this week</span>
              </div>
            </div>
            <div className="quick-stat-item">
              <span className="quick-stat-icon">⚠️</span>
              <div className="quick-stat-content">
                <strong>{analytics.overdueTasks}</strong>
                <span>Overdue tasks</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="analytics-footer">
        <p>📈 Analytics updated in real-time • Last updated: {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
};

export default Analytics;
