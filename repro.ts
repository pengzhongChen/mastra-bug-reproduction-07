import { mastra } from './src/mastra';
import { approvalsWorkflow, calls } from './src/mastra/workflows/foreach-approvals';

const RUN_ID = process.env.RUN_ID ?? 'fe-1';

await (await approvalsWorkflow.createRun({ runId: RUN_ID })).start({
  inputData: [{ v: 10 }, { v: 20 }, { v: 30 }],
});

const store = (await mastra.getStorage()!.getStore('workflows')) as any;
const before = await store.loadWorkflowSnapshot({ workflowName: 'foreach-approvals', runId: RUN_ID });
console.log('labels before   =', JSON.stringify(before?.resumeLabels));

// `approve-20` names the iteration for v=20 (index 1); forEachIndex says index 2 (v=30).
const result = await (await approvalsWorkflow.createRun({ runId: RUN_ID })).resume({
  label: 'approve-20',
  forEachIndex: 2,
  resumeData: { who: 'ALICE' },
});

const after = await store.loadWorkflowSnapshot({ workflowName: 'foreach-approvals', runId: RUN_ID });
const foreachOutput = (after?.context?.item as any)?.suspendPayload?.__workflow_meta?.foreachOutput ?? [];

console.log('core version    =', (await import('@mastra/core/package.json', { with: { type: 'json' } })).default.version);
console.log('resume status   =', result.status, '(no error thrown)');
console.log('calls           =', JSON.stringify(calls));
console.log('labels after    =', JSON.stringify(after?.resumeLabels));
console.log('approve-20 kept =', 'approve-20' in (after?.resumeLabels ?? {}));
console.log('approve-30 kept =', 'approve-30' in (after?.resumeLabels ?? {}));
console.log(
  'foreachOutput   =',
  JSON.stringify(foreachOutput.map((entry: any, index: number) => ({ index, status: entry?.status, who: entry?.output?.who }))),
);

process.exit(0);
