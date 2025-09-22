import React, { useState, useEffect } from 'react';
import { subscribeToLoadingState } from '../../services/api';
import LoadingSpinner from './LoadingSpinner';

const GlobalLoadingProvider: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToLoadingState(setIsLoading);
    return unsubscribe;
  }, []);

  if (!isLoading) {
    return null;
  }

  return <LoadingSpinner overlay message="Loading..." />;
};

export default GlobalLoadingProvider;