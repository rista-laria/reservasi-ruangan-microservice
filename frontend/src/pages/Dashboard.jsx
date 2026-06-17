import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(userData);
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, roomsRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/rooms')
      ]);
      setBookings(bookingsRes.data);
      setRooms(roomsRes.data);
    } catch (error) {
      toast.error('Gagal mengambil data');
    }
  };

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <h1>Dashboard</h1>
      <p>Selamat datang, {user?.nama}!</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '30px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>Total Ruangan</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea' }}>{rooms.length}</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>Total Booking</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>{bookings.length}</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>Booking Pending</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>
            {bookings.filter(b => b.status === 'pending').length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;