const { Cashfree } = require('cashfree-pg');

const cashfree = new Cashfree(
  Cashfree.SANDBOX,
  process.env.CASHFREE_APP_ID,
  process.env.CASHFREE_SECRET_KEY
);

exports.createOrder = async (orderId, orderAmount, customerId, customerPhone, customerEmail) => {
  const request = {
    order_amount: orderAmount,
    order_currency: 'INR',
    order_id: orderId,
    customer_details: {
      customer_id: String(customerId),
      customer_phone: customerPhone,
      customer_email: customerEmail
    },
    order_meta: {
      return_url: `http://localhost:3000/expense?order_id=${orderId}`
    }
  };

  console.log(cashfree);

  const response = await cashfree.PGCreateOrder(request);
  return response.data;
};

exports.getPaymentStatus = async (orderId) => {
  const response = await cashfree.PGOrderFetchPayments(orderId);
  const payments = response.data || [];

  const successfulPayment = payments.find((p) => p.payment_status === 'SUCCESS');
  if (successfulPayment) {
    return {
      status: 'SUCCESSFUL',
      paymentId: String(successfulPayment.cf_payment_id)
    };
  }

  const failedPayment = payments.find((p) => p.payment_status === 'FAILED');
  return {
    status: 'FAILED',
    paymentId: failedPayment ? String(failedPayment.cf_payment_id) : 'FAILED'
  };
};
