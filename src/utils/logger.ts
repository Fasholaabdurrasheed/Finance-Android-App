const isDev = process.env.EXPO_PUBLIC_ENV === 'development';

type LogLevel = 'log' | 'info' | 'warn' | 'error' | 'debug';

export const logger = {
  log: (message: string, data?: any) => {
    if (isDev) {
      console.log(`[LOG] ${message}`, data);
    }
  },

  info: (message: string, data?: any) => {
    if (isDev) {
      console.info(`[INFO] ${message}`, data);
    }
  },

  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${message}`, data);
  },

  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error);
  },

  debug: (message: string, data?: any) => {
    if (isDev) {
      console.debug(`[DEBUG] ${message}`, data);
    }
  },

  group: (label: string) => {
    if (isDev) {
      console.group(label);
    }
  },

  groupEnd: () => {
    if (isDev) {
      console.groupEnd();
    }
  },

  time: (label: string) => {
    if (isDev) {
      console.time(label);
    }
  },

  timeEnd: (label: string) => {
    if (isDev) {
      console.timeEnd(label);
    }
  },

  // API Logging
  logRequest: (method: string, url: string, data?: any) => {
    if (isDev) {
      logger.group(`${method} ${url}`);
      if (data) {
        logger.log('Request Data', data);
      }
      logger.groupEnd();
    }
  },

  logResponse: (method: string, url: string, status: number, data?: any) => {
    if (isDev) {
      logger.group(`${method} ${url} - ${status}`);
      if (data) {
        logger.log('Response Data', data);
      }
      logger.groupEnd();
    }
  },

  logError: (method: string, url: string, error: any) => {
    logger.group(`${method} ${url} - ERROR`);
    logger.error('Error', error);
    logger.groupEnd();
  },

  // Performance Logging
  logPerformance: (label: string, duration: number) => {
    if (isDev) {
      logger.log(`${label} - ${duration.toFixed(2)}ms`);
    }
  },
};

export default logger;
