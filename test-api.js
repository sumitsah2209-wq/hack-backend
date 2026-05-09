import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const DEMO_USER_ID = '69fdabbcf923adec7bd512ad';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'x-demo-user-id': DEMO_USER_ID
  }
});

async function testLoadFunds() {
  try {
    console.log('Testing load-funds...');
    const response = await api.post('/user/load-funds', { amount: 100 });
    console.log('✓ Load Funds Success:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('✗ Load Funds Error:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Message:', error.message);
    }
  }
}

async function testToggle() {
  try {
    console.log('\nTesting toggle...');
    const response = await api.post('/greenround/settings/toggle', { enabled: true });
    console.log('✓ Toggle Success:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log('✗ Toggle Error:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Message:', error.message);
    }
  }
}

async function run() {
  await testLoadFunds();
  await testToggle();
}

run();
