export interface HealthStatus {
  message: string;
  timestamp: string;
  status: 'healthy';
}

export async function getHealthStatus(): Promise<HealthStatus> {
  return {
    message: 'Your Server Health is Good!',
    timestamp: new Date().toISOString(),
    status: 'healthy',
  };
}
