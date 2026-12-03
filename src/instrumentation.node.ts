import { enableApiMockingServer } from '@/testing/msw/adapters/server';

export async function registerNodeInstrumentation(): Promise<void> {
  await enableApiMockingServer();
}
