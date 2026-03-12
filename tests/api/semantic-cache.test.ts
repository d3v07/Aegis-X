import { SemanticCache } from '../../src/api/middleware/semantic-cache';

describe('Semantic Caching', () => {
  let cache: SemanticCache;

  beforeEach(() => {
    cache = new SemanticCache(0.85); // Set threshold to 85% similarity
  });

  test('Should return null for a cache miss', async () => {
    const result = await cache.get('What is the standard operating pressure?');
    expect(result).toBeNull();
  });

  test('Should store and retrieve exact matches', async () => {
    const query = 'What is the standard operating pressure?';
    const response = 'The standard operating pressure is 150 PSI.';
    
    await cache.set(query, response);
    const cachedResponse = await cache.get(query);
    
    expect(cachedResponse).toBe(response);
  });

  test('Should retrieve matches above similarity threshold', async () => {
    const query1 = 'What is the standard operating pressure?';
    const response = 'The standard operating pressure is 150 PSI.';
    await cache.set(query1, response);

    // This query is slightly different but semantically identical
    const query2 = 'What is the normal operating pressure?';
    const cachedResponse = await cache.get(query2);
    
    expect(cachedResponse).toBe(response);
  });

  test('Should not retrieve matches below similarity threshold', async () => {
    const query1 = 'What is the standard operating pressure?';
    const response = 'The standard operating pressure is 150 PSI.';
    await cache.set(query1, response);

    // This query is semantically different
    const query2 = 'Where is the safety valve located?';
    const cachedResponse = await cache.get(query2);
    
    expect(cachedResponse).toBeNull();
  });
});
