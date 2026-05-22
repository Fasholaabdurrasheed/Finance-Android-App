import AsyncStorage from '@react-native-async-storage/async-storage';
import { logger } from '@utils/logger';

class StorageService {
  async setItem(key: string, value: any): Promise<void> {
    try {
      const jsonValue = typeof value === 'string' ? value : JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
      logger.log(`Storage: Set ${key}`);
    } catch (error) {
      logger.error(`Storage: Failed to set ${key}`, error);
      throw error;
    }
  }

  async getItem(key: string): Promise<any> {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value === null) return null;

      try {
        const parsed = JSON.parse(value);
        logger.log(`Storage: Got ${key}`);
        return parsed;
      } catch {
        // If parsing fails, return as string
        return value;
      }
    } catch (error) {
      logger.error(`Storage: Failed to get ${key}`, error);
      throw error;
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
      logger.log(`Storage: Removed ${key}`);
    } catch (error) {
      logger.error(`Storage: Failed to remove ${key}`, error);
      throw error;
    }
  }

  async multiSet(items: Record<string, any>): Promise<void> {
    try {
      const pairs = Object.entries(items).map(([key, value]) => [
        key,
        typeof value === 'string' ? value : JSON.stringify(value),
      ]);
      await AsyncStorage.multiSet(pairs as [string, string][]);
      logger.log('Storage: Multi-set completed');
    } catch (error) {
      logger.error('Storage: Multi-set failed', error);
      throw error;
    }
  }

  async multiGet(keys: string[]): Promise<Record<string, any>> {
    try {
      const pairs = await AsyncStorage.multiGet(keys);
      const result: Record<string, any> = {};

      for (const [key, value] of pairs) {
        if (value !== null) {
          try {
            result[key] = JSON.parse(value);
          } catch {
            result[key] = value;
          }
        }
      }

      logger.log('Storage: Multi-get completed');
      return result;
    } catch (error) {
      logger.error('Storage: Multi-get failed', error);
      throw error;
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
      logger.log('Storage: Cleared');
    } catch (error) {
      logger.error('Storage: Clear failed', error);
      throw error;
    }
  }

  async getAllKeys(): Promise<string[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const mutableKeys = [...keys];
      logger.log('Storage: Got all keys', mutableKeys);
      return mutableKeys;
    } catch (error) {
      logger.error('Storage: Get all keys failed', error);
      throw error;
    }
  }
}

export const storageService = new StorageService();

export default storageService;
