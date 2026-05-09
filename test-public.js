import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

async function testPublic() {
  try {
    console.log('Testing public analytics endpoint...');
    const response = await api.get('/greenround/analytics');
    console.log('✓ Success:', JSON.stringify(response.data, null, 2).substring(0, 200));
  } catch (error) {
    console.log('✗ Error:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Message:', error.message);
    }
  }
}

testPublic();
