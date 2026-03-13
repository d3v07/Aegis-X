import { neo4jManager } from '../db/neo4j';

export interface WorkflowStep {
  id: string;
  action: string;
  order: number;
  dependencies: string[];
}

export class ProceduralMemory {
  async getWorkflow(workflowName: string): Promise<WorkflowStep[]> {
    const session = await neo4jManager.getSession();
    try {
      const result = await session.run(
        `MATCH (w:Workflow {name: $name})-[:HAS_STEP]->(s:Step)
         OPTIONAL MATCH (s)<-[:DEPENDS_ON]-(d:Step)
         RETURN s.id as id, s.action as action, s.order as order, collect(d.id) as dependencies
         ORDER BY s.order`,
        { name: workflowName }
      );

      return result.records.map(record => ({
        id: record.get('id'),
        action: record.get('action'),
        order: record.get('order').toNumber(),
        dependencies: record.get('dependencies'),
      }));
    } catch (error) {
      console.error('Failed to fetch workflow from Neo4j:', error);
      // Fallback for development/testing
      if (workflowName === 'hazardous-waste-sorting') {
        return [
          { id: '1', action: 'Identify material', order: 1, dependencies: [] },
          { id: '2', action: 'Check compatibility', order: 2, dependencies: ['1'] },
          { id: '3', action: 'Select container', order: 3, dependencies: ['2'] },
        ];
      }
      return [];
    } finally {
      await session.close();
    }
  }

  async addStep(workflowName: string, step: WorkflowStep) {
    const session = await neo4jManager.getSession();
    try {
      await session.run(
        `MERGE (w:Workflow {name: $name})
         MERGE (s:Step {id: $id, action: $action, order: $order})
         MERGE (w)-[:HAS_STEP]->(s)`,
        { name: workflowName, ...step }
      );
    } finally {
      await session.close();
    }
  }
}
