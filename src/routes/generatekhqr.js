'use strict';
const db = require('../../models');
const { BakongKHQR, khqrData, IndividualInfo } = require('bakong-khqr');

const generatekhqr = async (req, res) => {
  const { id } = req.params;
  const { amount = 0.1 } = req.body;

  try {
    const [user] = await db.User.findOrCreate({
      where: { id },
      defaults: { id },
    });

    const order = await db.KhqrPayment.create({
      userId: user.id,
      amount: parseFloat(amount),
      status: 'pending',
      currency: 'USD',
      payment_method: 'khqr',
      paid: false,
    });

    const expirationTimestamp = Date.now() + 5 * 60 * 1000;

    // ── DEBUG ──
    console.log("USERNAME:", process.env.BAKONG_ACCOUNT_USERNAME);
    console.log("NAME:", process.env.BAKONG_ACCOUNT_NAME);
    // ── END DEBUG ──

    const individualInfo = new IndividualInfo(
      process.env.BAKONG_ACCOUNT_USERNAME,
      process.env.BAKONG_ACCOUNT_NAME,
      'PHNOM PENH',
      {
        currency: khqrData.currency.usd,
        amount: parseFloat(amount),
        expirationTimestamp,
      }
    );

    const qrData = new BakongKHQR().generateIndividual(individualInfo);
    console.log("qrData full:", JSON.stringify(qrData, null, 2));

    if (!qrData?.data?.qr) {
      throw new Error('KHQR generation failed');
    }

    await order.update({
      qr_code: qrData.data.qr,
      qr_md5:  qrData.data.md5,
      qr_expiration: expirationTimestamp,
    });

    return res.status(201).json({
      success: true,
      message: 'KHQR generated successfully!',
      data: {
        merchant_name:  process.env.BAKONG_ACCOUNT_NAME,
        id:             order.id,
        qr_code:        qrData.data.qr,
        qr_md5:         qrData.data.md5,
        amount:         order.amount,
        currency:       order.currency,
        qr_expiration:  new Date(expirationTimestamp).toISOString(),
      },
    });

  } catch (error) {
    console.error('Generate KHQR error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate KHQR',
      error: error.message,
    });
  }
};

module.exports = { generatekhqr };