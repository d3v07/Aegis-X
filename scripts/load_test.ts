import axios from 'axios';

async function runLoadTest(concurrentUsers: number, requestsPerUser: number) {
  console.log(`Starting load test with ${concurrentUsers} users, each making ${requestsPerUser} requests...`);
  
  const startTime = Date.now();
  const promises = [];

  for (let i = 0; i < concurrentUsers; i++) {
    promises.push(simulateUser(i, requestsPerUser));
  }

  const results = await Promise.all(promises);
  const totalDuration = (Date.now() - startTime) / 1000;
  
  const totalRequests = concurrentUsers * requestsPerUser;
  const successfulRequests = results.reduce((acc, userRes) => acc + userRes.successCount, 0);
  const failedRequests = totalRequests - successfulRequests;

  console.log('\n--- LOAD TEST RESULTS ---');
  console.log(`Total Requests:      ${totalRequests}`);
  console.log(`Successful:          ${successfulRequests}`);
  console.log(`Failed:              ${failedRequests}`);
  console.log(`Total Duration:      ${totalDuration.toFixed(2)}s`);
  console.log(`Avg Requests/Sec:    ${(totalRequests / totalDuration).toFixed(2)}`);
  console.log('-------------------------\n');
}

async function simulateUser(userId: number, requestCount: number) {
  let successCount = 0;
  const token = 'mock_token_for_load_test'; // In real test, use a valid JWT

  for (let j = 0; j < requestCount; j++) {
    try {
      // Hit the limited endpoint to test rate limiting and concurrent handling
      await axios.post('http://localhost:3000/api/chat', {
        message: `User ${userId} request ${j}: Is the worker safe?`
      }, {
        headers: { 'Authorization': `Bearer ${token}` },
        timeout: 2000
      });
      successCount++;
    } catch (error) {
      // Expected failures for 429 Too Many Requests
    }
  }
  return { successCount };
}

if (require.main === module) {
  runLoadTest(10, 50).catch(console.error);
}
