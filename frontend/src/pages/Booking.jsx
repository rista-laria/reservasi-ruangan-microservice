import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Booking = () => {
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState({
    room_id: '',
    tanggal: '',
    jam_mulai: '',
    jam_selesai: '',
    keperluan: ''
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await api.get('/rooms');
      setRooms(response.data.filter(r => r.status === 'aktif'));
    } catch (error) {
      toast.error('Gagal mengambil data ruangan');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    
    try {
      await api.post('/bookings', {
        ...formData,
        user_id: user.id
      });
      toast.success('Booking berhasil dibuat! Menunggu persetujuan admin.');
      setFormData({
        room_id: '',
        tanggal: '',
        jam_mulai: '',
        jam_selesai: '',
        keperluan: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal membuat booking');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '600px', marginTop: '30px' }}>
      <div className="card">
        <h2 style={{ marginBottom: '30px' }}>Booking Ruangan</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Pilih Ruangan</label>
            <select
              required
              value={formData.room_id}
              onChange={(e) => setFormData({...formData, room_id: e.target.value})}
            >
              <option value="">Pilih Ruangan</option>
              {rooms.map(room => (
                <option key={room.id} value={room.id}>
                  {room.nama_ruangan} - {room.lokasi} (Kapasitas: {room.kapasitas})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Tanggal</label>
            <input
              type="date"
              required
              value={formData.tanggal}
              onChange={(e) => setFormData({...formData, tanggal: e.target.value})}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Jam Mulai</label>
              <input
                type="time"
                required
                value={formData.jam_mulai}
                onChange={(e) => setFormData({...formData, jam_mulai: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Jam Selesai</label>
              <input
                type="time"
                required
                value={formData.jam_selesai}
                onChange={(e) => setFormData({...formData, jam_selesai: e.target.value})}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Keperluan</label>
            <textarea
              rows="3"
              required
              value={formData.keperluan}
              onChange={(e) => setFormData({...formData, keperluan: e.target.value})}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Booking
          </button>
        </form>
      </div>
    </div>
  );
};

export default Booking;