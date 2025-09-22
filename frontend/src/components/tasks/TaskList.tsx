import React, { useState, useEffect } from 'react';
import { Task, taskApi, CreateTaskRequest } from '../../services/api';
import TaskItem from './TaskItem';
import AddTaskForm from './AddTaskForm';
import EnhancedTaskForm from './EnhancedTaskForm';
import BulkOperations from './BulkOperations';
import './TaskList.css';

interface TaskListProps {
  projectId: number;
  projectName?: string;
  onTaskCountChange?: (totalTasks: number, completedTasks: number) => void;
}

const TaskList: React.FC<TaskListProps> = ({ 
  projectId, 
  projectName,
  onTaskCountChange 
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [filterPriority, setFilterPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [showEnhancedForm, setShowEnhancedForm] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [showBulkOperations, setShowBulkOperations] = useState(false);

  // Load tasks when component mounts or projectId changes
  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  // Update parent component when task counts change
  useEffect(() => {
    if (onTaskCountChange) {
      const completedTasks = tasks.filter(task => task.is_completed).length;
      onTaskCountChange(tasks.length, completedTasks);
    }
  }, [tasks, onTaskCountChange]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await taskApi.getProjectTasks(projectId);
      
      if (response.error) {
        setError(response.message || 'Failed to load tasks');
      } else {
        setTasks(response.data?.tasks || []);
      }
    } catch (error: any) {
      setError(error.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (description: string) => {
    try {
      const response = await taskApi.createTask(projectId, { description });
      
      if (!response.error && response.data?.task) {
        setTasks(prevTasks => [response.data!.task, ...prevTasks]);
      } else {
        throw new Error(response.message || 'Failed to create task');
      }
    } catch (error: any) {
      throw error; // Re-throw to let AddTaskForm handle the error display
    }
  };

  const handleCreateEnhancedTask = async (taskData: CreateTaskRequest) => {
    try {
      const response = await taskApi.createTask(projectId, taskData);
      
      if (!response.error && response.data?.task) {
        setTasks(prevTasks => [response.data!.task, ...prevTasks]);
        setShowEnhancedForm(false);
      } else {
        throw new Error(response.message || 'Failed to create task');
      }
    } catch (error: any) {
      throw error; // Re-throw to let EnhancedTaskForm handle the error display
    }
  };

  const handleSelectionChange = (taskIds: number[]) => {
    setSelectedTaskIds(taskIds);
  };

  const handleTaskSelectionChange = (taskId: number, isSelected: boolean) => {
    setSelectedTaskIds(prev => 
      isSelected 
        ? [...prev, taskId]
        : prev.filter(id => id !== taskId)
    );
  };

  const handleTasksUpdated = () => {
    loadTasks();
    setSelectedTaskIds([]);
  };

  const handleToggleTaskStatus = async (taskId: number, isCompleted: boolean) => {
    try {
      const response = await taskApi.updateTask(taskId, { is_completed: isCompleted });
      
      if (!response.error && response.data?.task) {
        setTasks(prevTasks =>
          prevTasks.map(task =>
            task.id === taskId ? response.data!.task : task
          )
        );
      }
      // Error handling is done by the API wrapper
    } catch (error: any) {
      console.error('Error toggling task status:', error);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      const response = await taskApi.deleteTask(taskId);
      
      if (!response.error) {
        setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
      }
      // Error handling is done by the API wrapper
    } catch (error: any) {
      console.error('Error deleting task:', error);
    }
  };

  const handleEditTask = async (taskId: number, newDescription: string) => {
    try {
      const response = await taskApi.updateTask(taskId, { description: newDescription });
      
      if (!response.error && response.data?.task) {
        // Update task in local state
        setTasks(prevTasks => 
          prevTasks.map(task => 
            task.id === taskId ? response.data!.task : task
          )
        );
      } else {
        throw new Error(response.message || 'Failed to update task');
      }
    } catch (error: any) {
      console.error('Error updating task:', error);
      throw error; // Re-throw to let TaskItem handle the error display
    }
  };

  // Filter and search tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = 
      filterStatus === 'all' || 
      (filterStatus === 'completed' && task.is_completed) ||
      (filterStatus === 'pending' && !task.is_completed);
    const matchesPriority = 
      filterPriority === 'all' || task.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Calculate completion stats
  const completedTasks = tasks.filter(task => task.is_completed);
  const pendingTasks = tasks.filter(task => !task.is_completed);
  const completionPercentage = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  
  // Filtered task groups
  const filteredPendingTasks = filteredTasks.filter(task => !task.is_completed);
  const filteredCompletedTasks = filteredTasks.filter(task => task.is_completed);

  if (loading) {
    return (
      <div className="task-list">
        <div className="loading-state">
          <div className="spinner" data-testid="loading-spinner"></div>
          <p>Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="task-list">
      <div className="task-list-header">
        <h2>
          {projectName ? `Tasks for ${projectName}` : 'Tasks'}
        </h2>
        <div className="task-summary">
          <span className="task-count">
            {completedTasks.length} / {tasks.length} completed
          </span>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <span className="completion-percentage">
            {completionPercentage}%
          </span>
        </div>
      </div>

      {error && (
        <div className="error-state">
          <p className="error-message">{error}</p>
          <button className="btn btn-primary" onClick={loadTasks}>
            Retry
          </button>
        </div>
      )}

      <div className="task-form-section">
        <div className="form-toggle-buttons">
          <button
            className={`form-toggle-btn ${!showEnhancedForm ? 'active' : ''}`}
            onClick={() => setShowEnhancedForm(false)}
          >
            ⚡ Quick Add
          </button>
          <button
            className={`form-toggle-btn ${showEnhancedForm ? 'active' : ''}`}
            onClick={() => setShowEnhancedForm(true)}
          >
            🎯 Advanced Add
          </button>
          {tasks.length > 0 && (
            <button
              className={`form-toggle-btn ${showBulkOperations ? 'active' : ''}`}
              onClick={() => setShowBulkOperations(!showBulkOperations)}
            >
              🔘 Bulk Operations
            </button>
          )}
        </div>

        {showEnhancedForm ? (
          <EnhancedTaskForm 
            onSubmit={handleCreateEnhancedTask}
            onCancel={() => setShowEnhancedForm(false)}
            placeholder="What needs to be done?"
          />
        ) : (
          <AddTaskForm 
            onSubmit={handleCreateTask}
            placeholder="What needs to be done?"
          />
        )}
      </div>

      {showBulkOperations && (
        <BulkOperations
          tasks={tasks}
          selectedTaskIds={selectedTaskIds}
          onSelectionChange={handleSelectionChange}
          onTasksUpdated={handleTasksUpdated}
        />
      )}

      {tasks.length > 0 && (
        <div className="task-controls">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          <div className="filter-sections">
            <div className="filter-group">
              <label className="filter-label">Status:</label>
              <div className="filter-buttons">
                <button
                  className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('all')}
                >
                  All ({tasks.length})
                </button>
                <button
                  className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('pending')}
                >
                  Pending ({pendingTasks.length})
                </button>
                <button
                  className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
                  onClick={() => setFilterStatus('completed')}
                >
                  Completed ({completedTasks.length})
                </button>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Priority:</label>
              <div className="filter-buttons">
                <button
                  className={`filter-btn priority-all ${filterPriority === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterPriority('all')}
                >
                  All Priorities
                </button>
                <button
                  className={`filter-btn priority-high ${filterPriority === 'high' ? 'active' : ''}`}
                  onClick={() => setFilterPriority('high')}
                >
                  🔴 High ({tasks.filter(t => t.priority === 'high').length})
                </button>
                <button
                  className={`filter-btn priority-medium ${filterPriority === 'medium' ? 'active' : ''}`}
                  onClick={() => setFilterPriority('medium')}
                >
                  🟡 Medium ({tasks.filter(t => t.priority === 'medium').length})
                </button>
                <button
                  className={`filter-btn priority-low ${filterPriority === 'low' ? 'active' : ''}`}
                  onClick={() => setFilterPriority('low')}
                >
                  🟢 Low ({tasks.filter(t => t.priority === 'low').length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="tasks-container">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Add your first task above!</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks match your search criteria.</p>
            <button 
              className="btn btn-primary"
              onClick={() => {
                setSearchTerm('');
                setFilterStatus('all');
                setFilterPriority('all');
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {(filterStatus === 'all' || filterStatus === 'pending') && filteredPendingTasks.length > 0 && (
              <div className="task-section">
                <h3 className="section-title">
                  Pending Tasks ({filteredPendingTasks.length})
                </h3>
                <div className="task-items">
                {filteredPendingTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggleStatus={handleToggleTaskStatus}
                    onDelete={handleDeleteTask}
                    onEdit={handleEditTask}
                    isSelected={selectedTaskIds.includes(task.id)}
                    onSelectionChange={handleTaskSelectionChange}
                    showSelection={showBulkOperations}
                  />
                ))}
                </div>
              </div>
            )}

            {(filterStatus === 'all' || filterStatus === 'completed') && filteredCompletedTasks.length > 0 && (
              <div className="task-section">
                <h3 className="section-title">
                  Completed Tasks ({filteredCompletedTasks.length})
                </h3>
                <div className="task-items">
                {filteredCompletedTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggleStatus={handleToggleTaskStatus}
                    onDelete={handleDeleteTask}
                    onEdit={handleEditTask}
                    isSelected={selectedTaskIds.includes(task.id)}
                    onSelectionChange={handleTaskSelectionChange}
                    showSelection={showBulkOperations}
                  />
                ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TaskList;