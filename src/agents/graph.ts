import { Annotation } from "@langchain/langgraph";
import { Diagnosis } from "./diagnostic";
import { WorkflowStep } from "./procedural-memory";

export const GraphState = Annotation.Root({
  query: Annotation<string>(),
  manualData: Annotation<string>(),
  diagnosis: Annotation<Diagnosis>(),
  evaluation: Annotation<{ approved: boolean; feedback?: string }>(),
  workflowSteps: Annotation<WorkflowStep[]>({
    reducer: (x, y) => y, // Replace with new steps
    default: () => [],
  }),
  steps: Annotation<string[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  summary: Annotation<string>(),
});

export type State = typeof GraphState.State;
