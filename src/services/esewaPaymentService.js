import esewaConfig from '../config/esewaConfig.js';

export const initiatePayment = async (amount, productId) => {
  return { status: 'INITIATED', url: esewaConfig.baseUrl };
};

export const verifyPayment = async (oid, amt, refId) => {
  return { status: 'SUCCESS' };
};
