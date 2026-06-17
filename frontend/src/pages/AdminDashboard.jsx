import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings');
      setBookings(response.data);
      updateStats(response.data);
    } catch (error) {
      toast.error('Gagal mengambil data booking');
    }
  };

  const updateStats = (data) => {
    setStats({
      total: data.length,
      pending: data.filter(b => b.status === 'pending').length,
      approved: data.filter(b => b.status === 'approved').length,
      rejected: data.filter(b => b.status === 'rejected').length
    });
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });
      toast.success(`Booking ${status === 'approved' ? 'disetujui' : 'ditolak'}`);
      fetchBookings();
    } catch (error) {
      toast.error('Gagal mengupdate status booking');
    }
  };

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <h1 style={{ marginBottom: '30px' }}>Admin Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>Total Booking</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea' }}>{stats.total}</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>Pending</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>{stats.pending}</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>Approved</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>{stats.approved}</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>Rejected</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ef4444' }}>{stats.rejected}</p>
        </div>
      </div>

      <div className="card">
        <h3>Daftar Booking</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>ID</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>User</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Ruangan</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Tanggal</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Jam</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '12px' }}>{booking.id}</td>
                  <td style={{ padding: '12px' }}>{booking.user_name}</td>
                  <td style={{ padding: '12px' }}>{booking.nama_ruangan}</td>
                  <td style={{ padding: '12px' }}>{booking.tanggal}</td>
                  <td style={{ padding: '12px' }}>{booking.jam_mulai} - {booking.jam_selesai}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      background: booking.status === 'pending' ? '#fef3c7' : 
                                booking.status === 'approved' ? '#d1fae5' : '#fee2e2',
                      color: booking.status === 'pending' ? '#92400e' : 
                             booking.status === 'approved' ? '#065f46' : '#991b1b',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px'
                    }}>
                      {booking.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {booking.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="btn btn-success"
                          onClick={() => handleStatusUpdate(booking.id, 'approved')}
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          Setuju
                        </button>
                        <button 
                          className="btn btn-danger"
                          onClick={() => handleStatusUpdate(booking.id, 'rejected')}
                          style={{ fontSize: '12px', padding: '6px 12px' }}
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;