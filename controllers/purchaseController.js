const Order = require('../models/order');
const cashfreeService = require('../services/cashfreeService');

exports.purchasePremium = async (req, res) => {
  try {
    const orderId = `order_${Date.now()}_${req.user.id}`;
    const orderAmount = 499;

    // 1. Call service to create order in Cashfree
    const orderData = await cashfreeService.createOrder(
      orderId,
      orderAmount,
      req.user.id,
      '9999999999',
      req.user.email
    );

    // 2. Save order in DB with status PENDING
    await req.user.createOrder({
      orderid: orderId,
      status: 'PENDING'
    });

    res.status(201).json({
      paymentSessionId: orderData.payment_session_id,
      orderId: orderId
    });
  } catch (err) {
    console.error('Purchase Premium Error:', err.response?.data || err.message);
    res.status(500).json({ message: 'Failed to initiate payment.' });
  }
};

exports.updateTransactionStatus = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findOne({ where: { orderid: orderId } });

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // 1. Ask Cashfree service for final payment status
    const paymentResult = await cashfreeService.getPaymentStatus(orderId);

    if (paymentResult.status === 'SUCCESSFUL') {
      // 2a. Update Order to SUCCESSFUL & upgrade user to premium
      await Promise.all([
        order.update({
          paymentid: paymentResult.paymentId,
          status: 'SUCCESSFUL'
        }),
        req.user.update({ ispremiumuser: true })
      ]);

      return res.status(200).json({
        success: true,
        message: 'Transaction Successful! You are now a Premium User.'
      });
    } else {
      // 2b. Update Order status from PENDING to FAILED
      await order.update({
        paymentid: paymentResult.paymentId,
        status: 'FAILED'
      });

      return res.status(400).json({
        success: false,
        message: 'TRANSACTION FAILED'
      });
    }
  } catch (err) {
    console.error('Update Transaction Error:', err.response?.data || err.message);
    res.status(500).json({ message: 'Error verifying transaction.' });
  }
};
