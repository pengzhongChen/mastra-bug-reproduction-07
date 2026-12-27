import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';

const itemSchema = z.object({ v: z.number() });

/** Every step invocation, in call order, so the delivery target is visible. */
export const calls: string[] = [];

const item = createStep({
  id: 'item',
  inputSchema: itemSchema,
  outputSchema: z.object({ v: z.number(), who: z.string() }),
  suspendSchema: z.object({ v: z.number() }),
  resumeSchema: z.object({ who: z.string() }),
  execute: async ({ inputData, resumeData, suspend }) => {
    if (!resumeData) {
      calls.push(`suspend:v=${inputData.v}`);
      await suspend({ v: inputData.v }, { resumeLabel: `approve-${inputData.v}` });
      return { v: inputData.v, who: 'none' };
    }
    calls.push(`v=${inputData.v}<-${resumeData.who}`);
    return { v: inputData.v, who: resumeData.who };
  },
});

export const approvalsWorkflow = createWorkflow({
  id: 'foreach-approvals',
  inputSchema: z.array(itemSchema),
  outputSchema: z.any(),
})
  .foreach(item, { concurrency: 3 })
  .commit();
