import React, { useState } from 'react';
import { Task, taskApi } from '../../services/api';
import './BulkOperations.css';

interface BulkOperationsProps {
  tasks: Task[];
  selectedTaskIds: number[];
  onSelectionChange: (taskIds: number[]) => void;
  onTasksUpdated: () => void;
}

const BulkOperations: React.FC<BulkOperationsProps> = ({
  tasks,
  selectedTaskIds,
  onSelectionChange,
  onTasksUpdated
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSelectAll = () => {
    if (selectedTaskIds.length === tasks.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(tasks.map(task => task.id));
    }
  };

  const handleSelectCompleted = () => {
    const completedIds = tasks.filter(task => task.is_completed).map(task => task.id);
    onSelectionChange(completedIds);
  };

  const handleSelectPending = () => {
    const pendingIds = tasks.filter(task => !task.is_completed).map(task => task.id);
    onSelectionChange(pendingIds);
  };

  const handleBulkDelete = async () => {
    if (selectedTaskIds.length === 0) return;
    
    const confirmMessage = `Are you sure you want to delete ${selectedTaskIds.length} task(s)? This action cannot be undone.`;
    if (!window.confirm(confirmMessage)) return;

    setIsProcessing(true);
    try {
      const deletePromises = selectedTaskIds.map(taskId => taskApi.deleteTask(taskId));
      await Promise.all(deletePromises);
      onSelectionChange([]);
      onTasksUpdated();
    } catch (error) {
      console.error('Bulk delete failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkMarkComplete = async () => {
    if (selectedTaskIds.length === 0) return;

    setIsProcessing(true);
    try {
      const updatePromises = selectedTaskIds.map(taskId => 
        taskApi.updateTask(taskId, { is_completed: true })
      );
      await Promise.all(updatePromises);
      onSelectionChange([]);
      onTasksUpdated();
    } catch (error) {
      console.error('Bulk mark complete failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkMarkPending = async () => {
    if (selectedTaskIds.length === 0) return;

    setIsProcessing(true);
    try {
      const updatePromises = selectedTaskIds.map(taskId => 
        taskApi.updateTask(taskId, { is_completed: false })
      );
      await Promise.all(updatePromises);
      onSelectionChange([]);
      onTasksUpdated();
    } catch (error) {
      console.error('Bulk mark pending failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkUpdatePriority = async (priority: 'high' | 'medium' | 'low') => {
    if (selectedTaskIds.length === 0) return;

    setIsProcessing(true);
    try {
      const updatePromises = selectedTaskIds.map(taskId => 
        taskApi.updateTask(taskId, { priority })
      );
      await Promise.all(updatePromises);
      onSelectionChange([]);
      onTasksUpdated();
    } catch (error) {
      console.error('Bulk priority update failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (tasks.length === 0) return null;

  return (
    <div className="bulk-operations">
      <div className="bulk-operations-header">
        <h4>🔘 Bulk Operations</h4>
        <div className="selection-info">
          {selectedTaskIds.length > 0 ? (
            <span className="selected-count">
              {selectedTaskIds.length} of {tasks.length} tasks selected
            </span>
          ) : (
            <span className="no-selection">No tasks selected</span>
          )}
        </div>
      </div>

      <div className="selection-controls">
        <div className="selection-buttons">
          <button
            className="selection-btn"
            onClick={handleSelectAll}
            disabled={isProcessing}
          >
            {selectedTaskIds.length === tasks.length ? '◻️ Deselect All' : '☑️ Select All'}
          </button>
          <button
            className="selection-btn"
            onClick={handleSelectCompleted}
            disabled={isProcessing}
          >
            ✅ Select Completed
          </button>
          <button
            className="selection-btn"
            onClick={handleSelectPending}
            disabled={isProcessing}
          >
            ⏳ Select Pending
          </button>
        </div>
      </div>

      {selectedTaskIds.length > 0 && (
        <div className="bulk-actions">
          <div className="action-group">
            <label className="action-label">Status Actions:</label>
            <div className="action-buttons">
              <button
                className="action-btn complete-btn"
                onClick={handleBulkMarkComplete}
                disabled={isProcessing}
              >
                {isProcessing ? '⏳' : '✅'} Mark Complete
              </button>
              <button
                className="action-btn pending-btn"
                onClick={handleBulkMarkPending}
                disabled={isProcessing}
              >
                {isProcessing ? '⏳' : '⏸️'} Mark Pending
              </button>
            </div>
          </div>

          <div className="action-group">
            <label className="action-label">Priority Actions:</label>
            <div className="action-buttons">
              <button
                className="action-btn priority-high"
                onClick={() => handleBulkUpdatePriority('high')}
                disabled={isProcessing}
              >
                🔴 High Priority
              </button>
              <button
                className="action-btn priority-medium"
                onClick={() => handleBulkUpdatePriority('medium')}
                disabled={isProcessing}
              >
                🟡 Medium Priority
              </button>
              <button
                className="action-btn priority-low"
                onClick={() => handleBulkUpdatePriority('low')}
                disabled={isProcessing}
              >
                🟢 Low Priority
              </button>
            </div>
          </div>

          <div className="action-group">
            <label className="action-label">Danger Zone:</label>
            <div className="action-buttons">
              <button
                className="action-btn delete-btn"
                onClick={handleBulkDelete}
                disabled={isProcessing}
              >
                {isProcessing ? '⏳' : '🗑️'} Delete Selected
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkOperations;
