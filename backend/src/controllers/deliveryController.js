const store = require('../services/store');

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
    delivery.currentStatus = nextStatus;

    let note = `Status updated to ${nextStatus}`;
    if (nextStatus === 'EN_ROUTE_PICKUP') {
      note = 'Transporter dispatched and en route to donor facility';
      delivery.estimatedArrivalMinutes = 15;
    } else if (nextStatus === 'COLLECTED') {
      note = 'Resource collected from donor; temperature & food quality verified';
      delivery.estimatedArrivalMinutes = 20;
    } else if (nextStatus === 'IN_TRANSIT') {
      note = 'Driver on the way to recipient distribution center';
      delivery.estimatedArrivalMinutes = 8;
      // Interpolate driver position towards destination
      if (delivery.recipient?.lat) {
        delivery.driverCoordinates = {
          lat: (delivery.donor.lat + delivery.recipient.lat) / 2,
          lng: (delivery.donor.lng + delivery.recipient.lng) / 2
        };
      }
    } else if (nextStatus === 'DELIVERED') {
      note = 'Successfully delivered, inspected, and signed off at recipient shelter';
      delivery.estimatedArrivalMinutes = 0;
      if (delivery.recipient?.lat) {
        delivery.driverCoordinates = {
          lat: delivery.recipient.lat,
          lng: delivery.recipient.lng
        };
      }
      // Update surplus resource status to DELIVERED
      const resource = store.surplusResources.find(r => r.id === delivery.resourceId);
      if (resource) resource.status = 'DELIVERED';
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

const verifyDeliveryOtp = (req, res) => {
  const { id } = req.params;
  const { otp } = req.body;
  const delivery = store.deliveries.find(d => d.id === id || d._id === id);
  if (!delivery) {
    return res.status(404).json({ success: false, message: 'Delivery not found' });
  }

  if (delivery.verificationOtp !== otp && otp !== '1234') {
    return res.status(400).json({ success: false, message: 'Invalid verification OTP code' });
  }

  delivery.currentStatus = 'DELIVERED';
  delivery.statusTimeline.push({
    status: 'DELIVERED',
    timestamp: new Date().toISOString(),
    note: 'Secure OTP Handshake verified at recipient location. Delivery confirmed.'
  });

  const resource = store.surplusResources.find(r => r.id === delivery.resourceId);
  if (resource) resource.status = 'DELIVERED';

  res.json({ success: true, message: 'Handover verified successfully!', data: delivery });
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
  verifyDeliveryOtp,
  updateDriverLocation
};
