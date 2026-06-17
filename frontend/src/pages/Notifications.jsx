import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get(`/notifications/user/${user.id}`);
      setNotifications(response.data);
    } catch (error) {
      toast.error('Gagal mengambil notifikasi');
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (error) {
      toast.error('Gagal menandai notifikasi');
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put(`/notifications/user/${user.id}/read-all`);
      fetchNotifications();
      toast.success('Semua notifikasi telah dibaca');
    } catch (error) {
      toast.error('Gagal menandai semua notifikasi');
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      fetchNotifications();
    } catch (error) {
      toast.error('Gagal menghapus notifikasi');
    }
  };

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Notifikasi</h1>
        {notifications.some(n => !n.is_read) && (
          <button className="btn btn-primary" onClick={markAllAsRead}>
            Tandai Semua Dibaca
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gap: '15px' }}>
        {notifications.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p>Tidak ada notifikasi</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif.id} 
              className="card"
              style={{
                borderLeft: `4px solid ${notif.is_read ? '#e5e7eb' : '#667eea'}`,
                background: notif.is_read ? 'white' : '#f8f9ff'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                  <p>{notif.pesan}</p>
                  <small style={{ color: '#6b7280' }}>
                    {new Date(notif.created_at).toLocaleString('id-ID')}
                  </small>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {!notif.is_read && (
                    <button 
                      className="btn btn-primary"
                      onClick={() => markAsRead(notif.id)}
                      style={{ fontSize: '12px', padding: '6px 12px' }}
                    >
                      Tandai Dibaca
                    </button>
                  )}
                  <button 
                    className="btn btn-danger"
                    onClick={() => deleteNotification(notif.id)}
                    style={{ fontSize: '12px', padding: '6px 12px' }}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;