import { RetrievalAgent } from './retrieval';
import { DiagnosticAgent, Diagnosis } from './diagnostic';
import { SelfCritiqueAgent } from './self-critique';
import { ProceduralMemory } from './procedural-memory';
import { StateGraph, START, END } from "@langchain/langgraph";
import { GraphState, State } from './graph';

export interface PipelineResult {
  summary: string;
  steps: string[];
  diagnosis?: Diagnosis;
}

export class SupervisorAgent {
  private retrieval: RetrievalAgent;
  private diagnostic: DiagnosticAgent;
  private critique: SelfCritiqueAgent;
  private memory: ProceduralMemory;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private app!: any;

  constructor(
    retrieval: RetrievalAgent, 
    diagnostic: DiagnosticAgent, 
    critique?: SelfCritiqueAgent,
    memory?: ProceduralMemory
  ) {
    this.retrieval = retrieval;
    this.diagnostic = diagnostic;
    this.critique = critique || new SelfCritiqueAgent();
    this.memory = memory || new ProceduralMemory();

    this.buildGraph();
  }

  private buildGraph() {
    const workflow = new StateGraph(GraphState)
      .addNode("retrieve", async (state) => {
        const manualData = await this.retrieval.fetch(state.query);
        return { manualData, steps: ["retrieval"] };
      })
      .addNode("diagnose", async (state) => {
        const diagnosis = await this.diagnostic.analyze(state.manualData);
        return { diagnosis, steps: ["diagnostic"] };
      })
      .addNode("plan", async (state) => {
        // Query Neo4j procedural memory for the specific workflow
        const workflowName = state.diagnosis.severity === 'high' ? 'hazardous-waste-sorting' : 'general-maintenance';
        const workflowSteps = await this.memory.getWorkflow(workflowName);
        return { workflowSteps, steps: ["procedural-memory"] };
      })
      .addNode("critique", async (state) => {
        const evaluation = await this.critique.evaluate(state.manualData, state.diagnosis);
        return { evaluation, steps: ["self-critique"] };
      })
      .addNode("synthesize", async (state) => {
        let summary = `Coordination complete. Analysis based on query: "${state.query}". Diagnosis: ${state.diagnosis.finding}. `;

        if (state.workflowSteps && state.workflowSteps.length > 0) {
          const nextStep = state.workflowSteps[0].action;
          summary += `Next procedural step: ${nextStep}.`;
        }

        if (state.evaluation && !state.evaluation.approved) {
           summary = `Safety override triggered. ${state.evaluation.feedback} Original diagnosis was: ${state.diagnosis.finding}`;
        }
        return { summary };
      });

    workflow.addEdge(START, "retrieve");
    workflow.addEdge("retrieve", "diagnose");
    workflow.addEdge("diagnose", "plan");
    workflow.addEdge("plan", "critique");
    workflow.addEdge("critique", "synthesize");
    workflow.addEdge("synthesize", END);

    this.app = workflow.compile();
  }
  async process(query: string): Promise<PipelineResult> {
    const finalState = await this.app.invoke({ query }) as State;
    
    return {
      summary: finalState.summary,
      steps: finalState.steps,
      diagnosis: finalState.diagnosis
    };
  }
}
