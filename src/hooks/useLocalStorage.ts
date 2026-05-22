import { useState, useCallback } from 'react';
import { storageService } from '@services/storage';

export const useLocalStorage = <T = any,>(key: string, initialValue?: T) => {
  const [value, setValue] = useState<T | null>(initialValue || null);
  const [isLoading, setIsLoading] = useState(true);

  // Load value from storage on mount
  const loadValue = useCallback(async () => {
    try {
      setIsLoading(true);
      const storedValue = await storageService.getItem(key);
      setValue(storedValue || initialValue || null);
    } finally {
      setIsLoading(false);
    }
  }, [key, initialValue]);

  // Save value to storage
  const saveValue = useCallback(
    async (newValue: T) => {
      try {
        await storageService.setItem(key, newValue);
        setValue(newValue);
      } catch (error) {
        console.error('Failed to save to storage', error);
      }
    },
    [key]
  );

  // Remove value from storage
  const removeValue = useCallback(async () => {
    try {
      await storageService.removeItem(key);
      setValue(null);
    } catch (error) {
      console.error('Failed to remove from storage', error);
    }
  }, [key]);

  return { value, setValue: saveValue, removeValue, isLoading, loadValue };
};
