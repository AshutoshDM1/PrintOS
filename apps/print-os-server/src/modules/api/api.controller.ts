export interface APIStatus {
  message: string;
  timestamp: string;
  status: 'healthy';
}

export async function getApiStatus(): Promise<APIStatus> {
  return {
    message: 'API is running!',
    timestamp: new Date().toISOString(),
    status: 'healthy',
  };
}
