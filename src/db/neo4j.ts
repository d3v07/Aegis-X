import neo4j, { Driver } from 'neo4j-driver';

class Neo4jManager {
  private driver: Driver;

  constructor() {
    const uri = process.env.NEO4J_URI || 'bolt://localhost:7687';
    const user = process.env.NEO4J_USER || 'neo4j';
    const password = process.env.NEO4J_PASSWORD || 'password';
    this.driver = neo4j.driver(uri, neo4j.auth.basic(user, password));
  }

  async getSession() {
    return this.driver.session();
  }

  async close() {
    await this.driver.close();
  }
}

export const neo4jManager = new Neo4jManager();
