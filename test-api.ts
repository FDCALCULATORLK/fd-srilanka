import fetch from 'node-fetch';

async function runTests() {
  const url = 'http://localhost:3000/api/fd/compare';
  
  const tests = [
    {
      name: 'TEST 1: 2,000,000 LKR, 12 months, individual, at maturity (Valid request)',
      payload: { amount: 2000000, tenure: 12, unit: 'months', customer_type: 'individual', payment_frequency: 'at_maturity' },
      expectStatus: 200,
      validate: (data: any) => data.success === true
    },
    {
      name: 'TEST 2: 100 LKR, 12 months (Below minimum deposit)',
      payload: { amount: 100, tenure: 12, unit: 'months', customer_type: 'individual', payment_frequency: 'at_maturity' },
      expectStatus: 200,
      validate: (data: any) => data.success === true && data.results.length === 0
    },
    {
      name: 'TEST 3: -1,000 LKR (Negative amount)',
      payload: { amount: -1000, tenure: 12, unit: 'months', customer_type: 'individual', payment_frequency: 'at_maturity' },
      expectStatus: 400,
      validate: (data: any) => data.success === false
    },
    {
      name: 'TEST 4: tenure = 0 (Zero tenure)',
      payload: { amount: 100000, tenure: 0, unit: 'months', customer_type: 'individual', payment_frequency: 'at_maturity' },
      expectStatus: 400,
      validate: (data: any) => data.success === false
    },
    {
      name: 'TEST 5: unit = weeks (Unsupported unit)',
      payload: { amount: 100000, tenure: 12, unit: 'weeks', customer_type: 'individual', payment_frequency: 'at_maturity' },
      expectStatus: 400,
      validate: (data: any) => data.success === false
    },
    {
      name: 'TEST 6: 999 months (No matching exact product, fallback expected)',
      payload: { amount: 100000, tenure: 999, unit: 'months', customer_type: 'individual', payment_frequency: 'at_maturity' },
      expectStatus: 200,
      validate: (data: any) => data.success === true && data.isExactMatch === false && data.results.length > 0 && !!data.strategyMessage
    },
    {
      name: 'TEST 7: 1 year (Using year calculation formula)',
      payload: { amount: 100000, tenure: 1, unit: 'years', customer_type: 'individual', payment_frequency: 'at_maturity' },
      expectStatus: 200,
      validate: (data: any) => data.success === true
    }
  ];

  let passed = 0;
  
  for (const test of tests) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(test.payload)
      });
      
      const data = await response.json();
      const statusPassed = response.status === test.expectStatus;
      const validationPassed = test.validate(data);
      
      if (statusPassed && validationPassed) {
        console.log(`✅ ${test.name}`);
        passed++;
      } else {
        console.error(`❌ ${test.name}`);
        console.error(`  Expected Status: ${test.expectStatus}, Got: ${response.status}`);
        console.error(`  Validation Passed: ${validationPassed}`);
        console.error(`  Response:`, JSON.stringify(data, null, 2));
      }
    } catch (err: any) {
      console.error(`❌ ${test.name} - Network/Parse Error:`, err.message);
    }
  }
  
  console.log(`\nResults: ${passed} / ${tests.length} passed.`);
}

runTests();
