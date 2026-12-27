import { Mastra } from '@mastra/core/mastra';
import { InMemoryStore } from '@mastra/core/storage';
import { approvalsWorkflow } from './workflows/foreach-approvals';

export const mastra = new Mastra({
  workflows: { 'foreach-approvals': approvalsWorkflow },
  storage: new InMemoryStore(),
  logger: false,
});
