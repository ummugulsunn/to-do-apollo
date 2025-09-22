import React, { useState } from 'react';
import './AddTaskForm.css';

interface AddTaskFormProps {
  onSubmit: (description: string) => Promise<void>;
  placeholder?: string;
}

const AddTaskForm: React.FC<AddTaskFormProps> = ({ 
  onSubmit, 
  placeholder = "Enter task description..." 
}) => {
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate input
    const trimmedDescription = description.trim();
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
      await onSubmit(trimmedDescription);
      setDescription(''); // Clear form on success
    } catch (error: any) {
      setError(error.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(e.target.value);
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

  return (
    <form className="add-task-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <textarea
          className={`task-input ${error ? 'error' : ''}`}
          value={description}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isSubmitting}
          rows={3}
          maxLength={500}
        />
        {error && <div className="error-message">{error}</div>}
        <div className="input-footer">
          <span className="character-count">
            {description.length}/500
          </span>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setDescription('');
                setError('');
              }}
              disabled={isSubmitting || !description.trim()}
            >
              Clear
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || !description.trim()}
            >
              {isSubmitting ? 'Adding...' : 'Add Task'}
            </button>
          </div>
        </div>
      </div>
      <div className="form-hint">
        Tip: Press Ctrl+Enter (Cmd+Enter on Mac) to quickly add the task
      </div>
    </form>
  );
};

export default AddTaskForm;