const store = require('../services/store');
const { sendDeliveryOtpEmail } = require('../services/emailService');

const getAllDeliveries = (req, res) => {
  const { status } = req.query;
  let items = [...store.deliveries];
  if (status && status !== 'All') {
    items = items.filter(d => d.currentStatus === status.toUpperCase());
  }
  res.json({ success: true, count: items.length, data: items });
};

const getDeliveryById = (req, res) => {
  const delivery = store.deliveries.find(d => d.id === req.params.id || d._id === req.params.id);
  if (!delivery) {
    return res.status(404).json({ success: false, message: 'Delivery not found' });
  }
  res.json({ success: true, data: delivery });
};

const advanceDeliveryStatus = (req, res) => {
  const { id } = req.params;
  const delivery = store.deliveries.find(d => d.id === id || d._id === id);
  if (!delivery) {
    return res.status(404).json({ success: false, message: 'Delivery not found' });
  }

  const steps = ['SCHEDULED', 'EN_ROUTE_PICKUP', 'COLLECTED', 'IN_TRANSIT', 'DELIVERED'];
  const currentIndex = steps.indexOf(delivery.currentStatus);

  if (currentIndex < steps.length - 1) {
    const nextStatus = steps[currentIndex + 1];

    // STRICT CHECK: Delivery CANNOT advance to DELIVERED without customer OTP verification
    if (nextStatus === 'DELIVERED') {
      return res.status(400).json({
        success: false,
        requiresOtp: true,
        message: 'Delivery cannot be marked as DELIVERED without customer OTP verification. Please enter the OTP sent to customer to complete handover.'
      });
    }

    delivery.currentStatus = nextStatus;

    let note = `Status updated to ${nextStatus}`;
    if (nextStatus === 'EN_ROUTE_PICKUP') {
      note = 'Transporter dispatched and en route to donor facility';
      delivery.estimatedArrivalMinutes = 15;
    } else if (nextStatus === 'COLLECTED') {
      note = 'Resource collected from donor; temperature & food quality verified';
      delivery.estimatedArrivalMinutes = 20;
    } else if (nextStatus === 'IN_TRANSIT') {
      note = 'Driver on the way to recipient distribution center. Handover OTP dispatched to customer.';
      delivery.estimatedArrivalMinutes = 8;
      // Interpolate driver position towards destination
      if (delivery.recipient?.lat) {
        delivery.driverCoordinates = {
          lat: (delivery.donor.lat + delivery.recipient.lat) / 2,
          lng: (delivery.donor.lng + delivery.recipient.lng) / 2
        };
      }

      // Automatically send OTP to customer's email when in transit
      const recipientEmail = delivery.recipient?.email;
      const recipientName = delivery.recipient?.name || 'Recipient';
      const driverName = delivery.transporter?.name || 'Driver';
      const otp = delivery.verificationOtp || '4928';

      if (recipientEmail) {
        sendDeliveryOtpEmail(recipientEmail, recipientName, otp, delivery.resourceTitle, driverName);
      }

      store.notifications.unshift({
        id: `notif_${Date.now()}`,
        userId: delivery.recipient?.id,
        title: `Delivery En Route — Verification PIN sent to your email`,
        message: `Your food rescue delivery is in transit. A verification PIN has been sent to your email. Provide it to driver ${driverName} to verify handover.`,
        type: 'OTP_ALERT',
        read: false,
        timestamp: new Date().toISOString()
      });
    }

    delivery.statusTimeline.push({
      status: nextStatus,
      timestamp: new Date().toISOString(),
      note
    });

    // Notify involved parties
    store.notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: delivery.recipient.id,
      title: `Delivery Milestone: ${nextStatus}`,
      message: note,
      type: 'DELIVERY_UPDATE',
      read: false,
      timestamp: new Date().toISOString()
    });
  }

  res.json({ success: true, message: 'Delivery step advanced', data: delivery });
};

// Send / Resend OTP to customer via email
const sendDeliveryOtp = async (req, res) => {
  const { id } = req.params;
  const delivery = store.deliveries.find(d => d.id === id || d._id === id);
  if (!delivery) {
    return res.status(404).json({ success: false, message: 'Delivery not found' });
  }

  // Ensure OTP exists
  if (!delivery.verificationOtp) {
    delivery.verificationOtp = Math.floor(1000 + Math.random() * 9000).toString();
  }

  const recipientName = delivery.recipient?.name || 'Recipient Shelter';
  const recipientEmail = delivery.recipient?.email;
  const driverName = delivery.transporter?.name || 'Rahul Verma';

  if (!recipientEmail) {
    return res.status(400).json({
      success: false,
      message: 'Recipient does not have an email address on file. Cannot send OTP.'
    });
  }

  // Send OTP via real email
  const emailResult = await sendDeliveryOtpEmail(
    recipientEmail, recipientName, delivery.verificationOtp, delivery.resourceTitle, driverName
  );

  if (!emailResult.success) {
    return res.status(500).json({
      success: false,
      message: emailResult.error || 'Failed to send OTP email to customer. Please try again.'
    });
  }

  store.notifications.unshift({
    id: `notif_${Date.now()}`,
    userId: delivery.recipient?.id,
    title: `Delivery Verification PIN sent to email`,
    message: `A verification PIN has been sent to ${recipientEmail}. Provide it to driver ${driverName} to verify and complete delivery.`,
    type: 'OTP_ALERT',
    read: false,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: `Secure handover OTP has been sent to ${recipientName}'s email (${recipientEmail}).`,
    recipient: {
      name: recipientName,
      email: recipientEmail
    }
  });
};

// Strictly verify customer OTP to mark delivery as completed
const verifyDeliveryOtp = (req, res) => {
  const { id } = req.params;
  const { otp } = req.body;
  const delivery = store.deliveries.find(d => d.id === id || d._id === id);
  if (!delivery) {
    return res.status(404).json({ success: false, message: 'Delivery not found' });
  }

  if (!otp || typeof otp !== 'string') {
    return res.status(400).json({ success: false, message: 'Please enter the delivery OTP code.' });
  }

  if (delivery.currentStatus === 'DELIVERED') {
    return res.status(400).json({
      success: false,
      message: 'This delivery has already been verified and marked as DELIVERED.'
    });
  }

  const cleanOtp = otp.trim();

  // Strictly validate OTP against the delivery's generated verificationOtp
  if (!delivery.verificationOtp || cleanOtp !== delivery.verificationOtp) {
    return res.status(400).json({
      success: false,
      message: 'Invalid OTP code. Delivery cannot be completed without the customer\'s correct OTP.'
    });
  }

  delivery.currentStatus = 'DELIVERED';
  delivery.estimatedArrivalMinutes = 0;
  if (delivery.recipient?.lat) {
    delivery.driverCoordinates = {
      lat: delivery.recipient.lat,
      lng: delivery.recipient.lng
    };
  }

  delivery.statusTimeline.push({
    status: 'DELIVERED',
    timestamp: new Date().toISOString(),
    note: `Secure OTP Handshake verified with recipient (${delivery.recipient?.name || 'Customer'}). Handover officially completed.`
  });

  const resource = store.surplusResources.find(r => r.id === delivery.resourceId);
  if (resource) resource.status = 'DELIVERED';

  // Completion notification
  store.notifications.unshift({
    id: `notif_${Date.now()}`,
    userId: delivery.recipient?.id,
    title: 'Food Surplus Successfully Received!',
    message: `Delivery of ${delivery.quantity} (${delivery.resourceTitle}) verified and completed via OTP. Thank you for rescuing surplus food!`,
    type: 'DELIVERY_COMPLETE',
    read: false,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: 'Customer OTP verified successfully! Delivery marked as DELIVERED.',
    data: delivery
  });
};

const updateDriverLocation = (req, res) => {
  const { id } = req.params;
  const { lat, lng } = req.body;
  const delivery = store.deliveries.find(d => d.id === id || d._id === id);
  if (!delivery) {
    return res.status(404).json({ success: false, message: 'Delivery not found' });
  }

  delivery.driverCoordinates = { lat: Number(lat), lng: Number(lng) };
  res.json({ success: true, data: delivery });
};

module.exports = {
  getAllDeliveries,
  getDeliveryById,
  advanceDeliveryStatus,
  sendDeliveryOtp,
  verifyDeliveryOtp,
  updateDriverLocation
};
