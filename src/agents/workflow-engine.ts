import { WorkflowStep } from './procedural-memory';

export class WorkflowEngine {
  async getNextSteps(workflow: WorkflowStep[], completedStepIds: string[]): Promise<WorkflowStep[]> {
    return workflow.filter(step => {
      // 1. Step is not already completed
      if (completedStepIds.includes(step.id)) return false;
      
      // 2. All dependencies are completed
      return step.dependencies.every(depId => completedStepIds.includes(depId));
    });
  }

  isWorkflowComplete(workflow: WorkflowStep[], completedStepIds: string[]): boolean {
    return workflow.every(step => completedStepIds.includes(step.id));
  }
}
