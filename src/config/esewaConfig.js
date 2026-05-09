const esewaConfig = {
  merchantCode: process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST',
  secretKey: process.env.ESEWA_SECRET_KEY || '8g7h3pkdn8aucg34sadf',
  baseUrl: process.env.ESEWA_BASE_URL || 'https://uat.esewa.com.np/epay/main',
};

export default esewaConfig;
