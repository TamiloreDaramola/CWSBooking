const nodemailer = require('nodemailer');
const express = require('express');
const router = express.Router();
const paystack = require('paystack')(process.env.PAYSTACK_SECRET_KEY);
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// POST a new booking and initialize payment
router.post('/pay', async (req, res) => {
  try {
    const { customerName, serviceId, bookingDate, bookingTime, email } = req.body;
    
    // Find the service to get the price
    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    // Create a new booking in your database
    const booking = await Booking.create({ customerName, ServiceId: serviceId, bookingDate, bookingTime });
    
    // Calculate the total amount in kobo (NGN 1 = 100 kobo)
    const amountInKobo = service.price * 100;

    // Initialize a Paystack transaction
    const response = await paystack.transaction.initialize({
      email: email,
      amount: amountInKobo,
      reference: `booking_${booking.id}`,
      metadata: { booking_id: booking.id }
    });

    // Send the authorization URL back to the frontend
    res.json({ authorization_url: response.data.authorization_url });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to initialize payment' });
  }
});

// POST a webhook for payment verification
router.post('/webhook', async (req, res) => {
  const hash = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
                     .update(JSON.stringify(req.body))
                     .digest('hex');

  if (hash === req.headers['x-paystack-signature']) {
    const event = req.body;
    if (event.event === 'charge.success') {
      const { reference, metadata, amount } = event.data;
      
      // Find the booking to get customer details
      const booking = await Booking.findByPk(metadata.booking_id, {
        include: Service // Include the Service model to get service details
      });

      if (booking) {
        // Create a Nodemailer transporter
        let transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        });

        // Email content (receipt)
        let mailOptions = {
          from: process.env.EMAIL_USER,
          to: booking.email, // Assuming you have an 'email' field in your Booking model
          subject: 'Booking Confirmation and Receipt',
          html: `
            <h1>Booking Confirmed!</h1>
            <p>Hello ${booking.customerName},</p>
            <p>Your booking for the **${booking.Service.name}** service has been confirmed.</p>
            <p>Date: ${booking.bookingDate}</p>
            <p>Time: ${booking.bookingTime}</p>
            <p>Amount Paid: ₦${amount / 100}</p>
            <p>Thank you for your business!</p>
          `
        };

        // Send the email
        transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            console.error('Error sending email:', error);
          } else {
            console.log('Email sent: ' + info.response);
          }
        });
      }
    }
  }
  res.sendStatus(200);
});

module.exports = router;