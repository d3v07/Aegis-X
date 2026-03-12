import { RetrievalAgent } from './retrieval';
import { DiagnosticAgent, Diagnosis } from './diagnostic';
import { SelfCritiqueAgent } from './self-critique';

export interface PipelineResult {
  summary: string;
  steps: string[];
  diagnosis?: Diagnosis;
}

export class SupervisorAgent {
  private retrieval: RetrievalAgent;
  private diagnostic: DiagnosticAgent;
  private critique: SelfCritiqueAgent;

  constructor(retrieval: RetrievalAgent, diagnostic: DiagnosticAgent, critique?: SelfCritiqueAgent) {
    this.retrieval = retrieval;
    this.diagnostic = diagnostic;
    this.critique = critique || new SelfCritiqueAgent();
  }

  async process(query: string): Promise<PipelineResult> {
    const steps: string[] = [];
    
    // Step 1: Retrieval
    steps.push('retrieval');
    const manualData = await this.retrieval.fetch(query);
    
    // Step 2: Diagnostic
    steps.push('diagnostic');
    const diagnosis = await this.diagnostic.analyze(manualData);

    // Step 3: Self-Critique
    steps.push('self-critique');
    const evaluation = await this.critique.evaluate(manualData, diagnosis);
    
    // Step 4: Synthesis (Supervisor's summary)
    let summary = `Coordination complete. Analysis based on query: "${query}". Diagnosis: ${diagnosis.finding}`;
    
    if (!evaluation.approved) {
       summary = `Safety override triggered. ${evaluation.feedback} Original diagnosis was: ${diagnosis.finding}`;
    }

    return {
      summary,
      steps,
      diagnosis
    };
  }
}
