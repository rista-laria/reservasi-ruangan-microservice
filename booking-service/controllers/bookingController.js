const db = require('../config/db');
const axios = require('axios');

exports.getBookings = async (req, res) => {
  try {
    const [bookings] = await db.query(`
      SELECT b.*, r.nama_ruangan 
      FROM bookings b
      JOIN room_db.rooms r ON b.room_id = r.id
      ORDER BY b.tanggal DESC
    `);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getBookingsByUser = async (req, res) => {
  try {
    const [bookings] = await db.query(`
      SELECT b.*, r.nama_ruangan 
      FROM bookings b
      JOIN room_db.rooms r ON b.room_id = r.id
      WHERE b.user_id = ?
      ORDER BY b.tanggal DESC
    `, [req.params.userId]);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const [bookings] = await db.query(`
      SELECT b.*, r.nama_ruangan 
      FROM bookings b
      JOIN room_db.rooms r ON b.room_id = r.id
      WHERE b.id = ?
    `, [req.params.id]);
    if (bookings.length === 0) return res.status(404).json({ message: 'Booking not found' });
    res.json(bookings[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createBooking = async (req, res) => {
  try {
    const { user_id, room_id, tanggal, jam_mulai, jam_selesai, keperluan } = req.body;
    
    const [existing] = await db.query(
      `SELECT * FROM bookings 
       WHERE room_id = ? AND tanggal = ? AND status != 'rejected'
       AND ((jam_mulai <= ? AND jam_selesai > ?) OR (jam_mulai < ? AND jam_selesai >= ?) OR (jam_mulai >= ? AND jam_selesai <= ?))`,
      [room_id, tanggal, jam_mulai, jam_mulai, jam_selesai, jam_selesai, jam_mulai, jam_selesai]
    );
    
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Room is not available at this time' });
    }
    
    const [result] = await db.query(
      'INSERT INTO bookings (user_id, room_id, tanggal, jam_mulai, jam_selesai, keperluan, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [user_id, room_id, tanggal, jam_mulai, jam_selesai, keperluan, 'pending']
    );
    
    try {
      await axios.post(`${process.env.NOTIFICATION_SERVICE_URL}/api/notifications`, {
        user_id,
        pesan: `Booking ruangan telah dibuat, menunggu persetujuan.`
      });
    } catch (error) {
      console.error('Failed to send notification:', error.message);
    }
    
    res.status(201).json({
      message: 'Booking created',
      booking: { id: result.insertId, user_id, room_id, tanggal, jam_mulai, jam_selesai, keperluan, status: 'pending' }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const [result] = await db.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Booking not found' });
    
    const [bookings] = await db.query(`
      SELECT b.*, r.nama_ruangan 
      FROM bookings b
      JOIN room_db.rooms r ON b.room_id = r.id
      WHERE b.id = ?
    `, [req.params.id]);
    
    if (bookings.length > 0) {
      const booking = bookings[0];
      const statusMessage = status === 'approved' ? 'disetujui' : 'ditolak';
      try {
        await axios.post(`${process.env.NOTIFICATION_SERVICE_URL}/api/notifications`, {
          user_id: booking.user_id,
          pesan: `Booking ${booking.nama_ruangan} pada ${booking.tanggal} ${booking.jam_mulai} telah ${statusMessage}`
        });
      } catch (error) {
        console.error('Failed to send notification:', error.message);
      }
    }
    
    res.json({ message: `Booking ${status}` });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    const [bookings] = await db.query('SELECT user_id FROM bookings WHERE id = ?', [req.params.id]);
    const [result] = await db.query('DELETE FROM bookings WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Booking not found' });
    
    if (bookings.length > 0) {
      try {
        await axios.post(`${process.env.NOTIFICATION_SERVICE_URL}/api/notifications`, {
          user_id: bookings[0].user_id,
          pesan: `Booking ruangan telah dibatalkan`
        });
      } catch (error) {
        console.error('Failed to send notification:', error.message);
      }
    }
    
    res.json({ message: 'Booking deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};