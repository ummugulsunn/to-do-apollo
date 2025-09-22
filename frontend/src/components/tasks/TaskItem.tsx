import React, { useState } from 'react';
import { Task } from '../../services/api';
import './TaskItem.css';

interface TaskItemProps {
  task: Task;
  onToggleStatus: (taskId: number, isCompleted: boolean) => Promise<void>;
  onDelete?: (taskId: number) => Promise<void>;
  onEdit?: (taskId: number, newDescription: string) => Promise<void>;
  isSelected?: boolean;
  onSelectionChange?: (taskId: number, isSelected: boolean) => void;
  showSelection?: boolean;
}

const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  onToggleStatus, 
  onDelete, 
  onEdit,
  isSelected = false,
  onSelectionChange,
  showSelection = false
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.description);

  const handleStatusToggle = async () => {
    if (isUpdating) return;
    
    setIsUpdating(true);
    try {
      await onToggleStatus(task.id, !task.is_completed);
    } catch (error) {
      console.error('Failed to update task status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    
    if (window.confirm(`Are you sure you want to delete this task: "${task.description}"?`)) {
      try {
        await onDelete(task.id);
      } catch (error) {
        console.error('Failed to delete task:', error);
      }
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditValue(task.description);
  };

  const handleSaveEdit = async () => {
    if (!onEdit || editValue.trim() === task.description) {
      setIsEditing(false);
      return;
    }

    if (!editValue.trim()) {
      setEditValue(task.description);
      setIsEditing(false);
      return;
    }

    try {
      setIsUpdating(true);
      await onEdit(task.id, editValue.trim());
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update task:', error);
      setEditValue(task.description); // Reset on error
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditValue(task.description);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDueDate = (dateString: string | null | undefined) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { text: `Overdue by ${Math.abs(diffDays)} day(s)`, isOverdue: true };
    } else if (diffDays === 0) {
      return { text: 'Due today', isToday: true };
    } else if (diffDays === 1) {
      return { text: 'Due tomorrow', isTomorrow: true };
    } else {
      return { text: `Due in ${diffDays} day(s)`, isUpcoming: true };
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  };

  const getPriorityClass = (priority: string) => {
    return `priority-${priority}`;
  };

  const dueDateInfo = formatDueDate(task.due_date);

  const handleSelectionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onSelectionChange) {
      onSelectionChange(task.id, e.target.checked);
    }
  };

  return (
    <div className={`task-item ${task.is_completed ? 'completed' : 'pending'} ${getPriorityClass(task.priority)} ${isSelected ? 'selected' : ''}`}>
      <div className="task-content">
        {showSelection && (
          <input
            type="checkbox"
            className="task-selection-checkbox"
            checked={isSelected}
            onChange={handleSelectionChange}
            disabled={isUpdating}
          />
        )}
        <button
          className={`task-checkbox ${task.is_completed ? 'checked' : ''}`}
          onClick={handleStatusToggle}
          disabled={isUpdating}
          title={task.is_completed ? 'Mark as pending' : 'Mark as completed'}
        >
          {isUpdating ? '⏳' : task.is_completed ? '✓' : '○'}
        </button>
        
        <div className="task-details">
          {isEditing ? (
            <div className="edit-mode">
              <textarea
                className="edit-input"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isUpdating}
                maxLength={500}
                rows={2}
                autoFocus
              />
              <div className="edit-actions">
                <button
                  className="save-btn"
                  onClick={handleSaveEdit}
                  disabled={isUpdating || !editValue.trim()}
                >
                  {isUpdating ? '⏳' : '✓'}
                </button>
                <button
                  className="cancel-btn"
                  onClick={handleCancelEdit}
                  disabled={isUpdating}
                >
                  ✕
                </button>
              </div>
              <div className="edit-hint">
                Ctrl+Enter to save, Escape to cancel
              </div>
            </div>
          ) : (
            <>
              <div className="task-header">
                <span className={`task-description ${task.is_completed ? 'completed-text' : ''}`}>
                  {task.description}
                </span>
                <div className="task-badges">
                  <span className={`priority-badge ${task.priority}`} title={`${task.priority} priority`}>
                    {getPriorityIcon(task.priority)} {task.priority.toUpperCase()}
                  </span>
                  {dueDateInfo && (
                    <span 
                      className={`due-date-badge ${
                        dueDateInfo.isOverdue ? 'overdue' : 
                        dueDateInfo.isToday ? 'today' : 
                        dueDateInfo.isTomorrow ? 'tomorrow' : 'upcoming'
                      }`}
                      title={`Due: ${new Date(task.due_date!).toLocaleString()}`}
                    >
                      📅 {dueDateInfo.text}
                    </span>
                  )}
                </div>
              </div>
              <div className="task-meta">
                <span className="task-date">
                  Created: {formatDate(task.created_at)}
                </span>
                {task.updated_at !== task.created_at && (
                  <span className="task-date">
                    Updated: {formatDate(task.updated_at)}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      
      {!isEditing && (
        <div className="task-actions">
          {onEdit && (
            <button 
              className="action-btn edit-btn" 
              onClick={handleEdit}
              title="Edit task"
              disabled={isUpdating}
            >
              ✏️
            </button>
          )}
          {onDelete && (
            <button 
              className="action-btn delete-btn" 
              onClick={handleDelete}
              title="Delete task"
              disabled={isUpdating}
            >
              🗑️
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskItem;