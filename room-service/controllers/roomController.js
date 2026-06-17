const db = require('../config/db');

exports.getRooms = async (req, res) => {
  try {
    const [rooms] = await db.query('SELECT * FROM rooms ORDER BY id');
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getRoomById = async (req, res) => {
  try {
    const [rooms] = await db.query('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
    if (rooms.length === 0) return res.status(404).json({ message: 'Room not found' });
    res.json(rooms[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createRoom = async (req, res) => {
  try {
    const { nama_ruangan, kapasitas, fasilitas, lokasi, status } = req.body;
    const [result] = await db.query(
      'INSERT INTO rooms (nama_ruangan, kapasitas, fasilitas, lokasi, status) VALUES (?, ?, ?, ?, ?)',
      [nama_ruangan, kapasitas, fasilitas, lokasi, status || 'aktif']
    );
    res.status(201).json({ message: 'Room created', room: { id: result.insertId, nama_ruangan, kapasitas, fasilitas, lokasi, status: status || 'aktif' } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateRoom = async (req, res) => {
  try {
    const { nama_ruangan, kapasitas, fasilitas, lokasi, status } = req.body;
    const [result] = await db.query(
      'UPDATE rooms SET nama_ruangan = ?, kapasitas = ?, fasilitas = ?, lokasi = ?, status = ? WHERE id = ?',
      [nama_ruangan, kapasitas, fasilitas, lokasi, status, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteRoom = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM rooms WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.checkAvailability = async (req, res) => {
  try {
    const { room_id, tanggal, jam_mulai, jam_selesai } = req.query;
    const [bookings] = await db.query(
      `SELECT * FROM booking_db.bookings 
       WHERE room_id = ? AND tanggal = ? AND status != 'rejected'
       AND ((jam_mulai <= ? AND jam_selesai > ?) OR (jam_mulai < ? AND jam_selesai >= ?) OR (jam_mulai >= ? AND jam_selesai <= ?))`,
      [room_id, tanggal, jam_mulai, jam_mulai, jam_selesai, jam_selesai, jam_mulai, jam_selesai]
    );
    res.json({ available: bookings.length === 0, conflictingBookings: bookings });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};