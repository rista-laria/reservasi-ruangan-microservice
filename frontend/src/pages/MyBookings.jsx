import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get(`/bookings/user/${user.id}`);
      setBookings(response.data);
    } catch (error) {
      toast.error('Gagal mengambil data booking');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Yakin ingin membatalkan booking ini?')) return;
    try {
      await api.delete(`/bookings/${id}`);
      toast.success('Booking berhasil dibatalkan');
      fetchBookings();
    } catch (error) {
      toast.error('Gagal membatalkan booking');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return '#f59e0b';
      case 'approved': return '#10b981';
      case 'rejected': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <h1 style={{ marginBottom: '30px' }}>Booking Saya</h1>
      <div style={{ display: 'grid', gap: '20px' }}>
        {bookings.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p>Belum ada booking</p>
          </div>
        ) : (
          bookings.map((booking) => (
            <div key={booking.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                  <h3>{booking.nama_ruangan}</h3>
                  <p><strong>Tanggal:</strong> {booking.tanggal}</p>
                  <p><strong>Jam:</strong> {booking.jam_mulai} - {booking.jam_selesai}</p>
                  <p><strong>Keperluan:</strong> {booking.keperluan}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p>
                    <strong>Status:</strong>
                    <span style={{ color: getStatusColor(booking.status), fontWeight: 'bold' }}>
                      {' '}{booking.status.toUpperCase()}
                    </span>
                  </p>
                  {booking.status === 'pending' && (
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleCancel(booking.id)}
                      style={{ marginTop: '10px' }}
                    >
                      Batalkan
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyBookings;