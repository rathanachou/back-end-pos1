'use strict';
const axios = require('axios');
const db    = require('../../models');

const checkpayment = async (req, res) => {
  const { id }     = req.params;
  const { qr_md5 } = req.body;

  if (!process.env.BAKONG_PROD_BASE_API_URL || !process.env.BAKONG_ACCESS_TOKEN) {
    return res.status(500).json({
      success: false,
      message: 'Missing Bakong environment variables',
    });
  }

  try {
    const user = await db.User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const order = await db.KhqrPayment.findOne({
      where: { userId: id, qr_md5 },
    });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.paid && order.status === 'paid') {
      return res.status(200).json({
        success: true,
        message: 'Payment already confirmed',
        data: {
          id:         order.id,
          bakongHash: order.bakongHash,
          paid_at:    order.paid_at,
        },
      });
    }

    if (order.qr_expiration && Date.now() > order.qr_expiration) {
      await order.update({ status: 'expired' });
      return res.status(400).json({
        success: false,
        message: 'QR code has expired',
      });
    }

    const { data } = await axios.post(
      `${process.env.BAKONG_PROD_BASE_API_URL}/check_transaction_by_md5`,
      { md5: order.qr_md5 },
      { headers: { Authorization: `Bearer ${process.env.BAKONG_ACCESS_TOKEN}` } }
    );

    console.log('Bakong response:', data);

    if (data.responseCode === 0 && data.data?.hash) {
      const paid_at = new Date().toISOString();

      await order.update({
        bakongHash:     data.data.hash,
        fromAccountId:  data.data.fromAccountId,
        toAccountId:    data.data.toAccountId,
        currency:       data.data.currency,
        amount:         data.data.amount,
        description:    data.data.description,
        transaction_id: data.data.hash,
        paid:           true,
        paid_at,
        status:         'paid',
      });

      console.log('Payment confirmed ✅');
      return res.status(200).json({
        success: true,
        message: 'Payment confirmed',
        data: { id: order.id, bakongHash: data.data.hash, paid_at },
      });
    }

    console.log('Payment not found ❌');
    return res.status(404).json({
      success: false,
      message: 'Payment not found',
    });

  } catch (error) {
    console.error('Payment check error:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { checkpayment };