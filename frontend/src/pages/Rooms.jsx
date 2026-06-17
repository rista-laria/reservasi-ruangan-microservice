import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nama_ruangan: '',
    kapasitas: '',
    fasilitas: '',
    lokasi: '',
    status: 'aktif'
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await api.get('/rooms');
      setRooms(response.data);
    } catch (error) {
      toast.error('Gagal mengambil data ruangan');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/rooms', formData);
      toast.success('Ruangan berhasil ditambahkan');
      setShowForm(false);
      setFormData({ nama_ruangan: '', kapasitas: '', fasilitas: '', lokasi: '', status: 'aktif' });
      fetchRooms();
    } catch (error) {
      toast.error('Gagal menambahkan ruangan');
    }
  };

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Daftar Ruangan</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Batal' : '+ Tambah Ruangan'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '30px' }}>
          <h3>Tambah Ruangan Baru</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label>Nama Ruangan</label>
                <input
                  type="text"
                  required
                  value={formData.nama_ruangan}
                  onChange={(e) => setFormData({...formData, nama_ruangan: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Kapasitas</label>
                <input
                  type="number"
                  required
                  value={formData.kapasitas}
                  onChange={(e) => setFormData({...formData, kapasitas: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Lokasi</label>
                <input
                  type="text"
                  required
                  value={formData.lokasi}
                  onChange={(e) => setFormData({...formData, lokasi: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="aktif">Aktif</option>
                  <option value="nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Fasilitas</label>
              <textarea
                rows="3"
                value={formData.fasilitas}
                onChange={(e) => setFormData({...formData, fasilitas: e.target.value})}
              />
            </div>
            <button type="submit" className="btn btn-success">Simpan</button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {rooms.map((room) => (
          <div key={room.id} className="card">
            <h3>{room.nama_ruangan}</h3>
            <p><strong>Kapasitas:</strong> {room.kapasitas} orang</p>
            <p><strong>Lokasi:</strong> {room.lokasi}</p>
            <p><strong>Fasilitas:</strong> {room.fasilitas}</p>
            <p>
              <strong>Status:</strong> 
              <span style={{ 
                color: room.status === 'aktif' ? '#10b981' : '#ef4444',
                fontWeight: 'bold'
              }}>
                {' '}{room.status}
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Rooms;