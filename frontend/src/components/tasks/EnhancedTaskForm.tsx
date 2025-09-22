import React, { useState } from 'react';
import { CreateTaskRequest } from '../../services/api';
import './EnhancedTaskForm.css';

interface EnhancedTaskFormProps {
  onSubmit: (taskData: CreateTaskRequest) => Promise<void>;
  onCancel?: () => void;
  placeholder?: string;
  initialData?: Partial<CreateTaskRequest>;
}

const EnhancedTaskForm: React.FC<EnhancedTaskFormProps> = ({ 
  onSubmit, 
  onCancel,
  placeholder = "Enter task description...",
  initialData = {}
}) => {
  const [formData, setFormData] = useState<CreateTaskRequest>({
    description: initialData.description || '',
    priority: initialData.priority || 'medium',
    due_date: initialData.due_date || ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate input
    const trimmedDescription = formData.description.trim();
    if (!trimmedDescription) {
      setError('Task description is required');
      return;
    }
    
    if (trimmedDescription.length > 500) {
      setError('Task description must be less than 500 characters');
      return;
    }
    
    try {
      setError('');
      setIsSubmitting(true);
      
      const taskData: CreateTaskRequest = {
        description: trimmedDescription,
        priority: formData.priority,
        due_date: formData.due_date || undefined
      };
      
      await onSubmit(taskData);
      
      // Clear form on success
      setFormData({
        description: '',
        priority: 'medium',
        due_date: ''
      });
    } catch (error: any) {
      setError(error.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) {
      setError(''); // Clear error when user starts typing
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  const getPriorityColor = (priority: string | undefined) => {
    switch (priority) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const formatDateForInput = (dateString: string | undefined) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toISOString().slice(0, 16); // Format for datetime-local input
    } catch {
      return '';
    }
  };

  const formatDateForSubmission = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toISOString();
    } catch {
      return '';
    }
  };

  return (
    <form className="enhanced-task-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Task Description *
        </label>
        <textarea
          id="description"
          name="description"
          className={`task-input ${error ? 'error' : ''}`}
          value={formData.description}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isSubmitting}
          rows={3}
          maxLength={500}
          required
        />
        <div className="input-footer">
          <span className="character-count">
            {formData.description.length}/500
          </span>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="priority" className="form-label">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleInputChange}
            className="priority-select"
            disabled={isSubmitting}
            style={{ borderColor: getPriorityColor(formData.priority) }}
          >
            <option value="low">🟢 Low Priority</option>
            <option value="medium">🟡 Medium Priority</option>
            <option value="high">🔴 High Priority</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="due_date" className="form-label">
            Due Date
          </label>
          <input
            id="due_date"
            name="due_date"
            type="datetime-local"
            value={formatDateForInput(formData.due_date)}
            onChange={(e) => {
              const formattedDate = formatDateForSubmission(e.target.value);
              setFormData(prev => ({ ...prev, due_date: formattedDate }));
            }}
            className="date-input"
            disabled={isSubmitting}
            min={new Date().toISOString().slice(0, 16)}
          />
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting || !formData.description.trim()}
        >
          {isSubmitting ? 'Creating...' : 'Create Task'}
        </button>
      </div>

      <div className="form-hint">
        💡 Tip: Press Ctrl+Enter (Cmd+Enter on Mac) to quickly create the task
      </div>
    </form>
  );
};

export default EnhancedTaskForm;
