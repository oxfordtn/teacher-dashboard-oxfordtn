// src/pages/AdminSheets.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { googleSheets } from '../services/googleSheets';
import '../styles/admin.css';

const AdminSheets = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    const data = await googleSheets.getAllUsers();
    setUsers(data);
    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SHEET_ID = process.env.REACT_APP_GOOGLE_SHEETS_ID;
  const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}`;

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
          <div className="admin-profile">
            <span className="profile-dot"></span>
            <span>Administrateur</span>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <button className="nav-button active">
            📊 Tableau de bord
          </button>
          <a 
            href={SHEET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-button"
          >
            📗 Éditer Google Sheets
          </a>
          <button className="nav-button logout" onClick={handleLogout}>
            🚪 Déconnexion
          </button>
        </nav>
        
        <div className="sidebar-footer">
          <p>IT Oxford - v1.0</p>
          <p style={{ fontSize: '11px', marginTop: '10px', opacity: 0.7 }}>
            ⚡ Mode lecture seule
          </p>
        </div>
      </aside>

      <main className="admin-main">
        <div style={{ marginBottom: '20px' }}>
          <div style={{ 
            background: '#fef3c7', 
            borderLeft: '4px solid #f59e0b',
            padding: '16px 20px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            <span style={{ fontSize: '24px' }}>⚠️</span>
            <div style={{ flex: 1 }}>
              <strong style={{ color: '#92400e' }}>Mode lecture seule</strong>
              <p style={{ color: '#b45309', margin: '4px 0 0' }}>
                Pour ajouter/modifier des utilisateurs, éditez directement Google Sheets
              </p>
            </div>
            <a 
              href={SHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: '#f59e0b',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              📗 Ouvrir Google Sheets
            </a>
          </div>
        </div>

        <div className="users-section">
          <div className="section-header">
            <h2>👥 Utilisateurs ({users.length})</h2>
            <button 
              onClick={loadUsers}
              style={{
                padding: '10px 20px',
                background: '#0b109f',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              🔄 Rafraîchir
            </button>
          </div>

          {loading ? (
            <div className="loading">Chargement...</div>
          ) : (
            <div className="users-grid">
              {users.length === 0 ? (
                <div className="no-users">
                  Aucun utilisateur trouvé dans Google Sheets
                </div>
              ) : (
                users.map(user => (
                  <div key={user.code} className="user-card">
                    <div className="user-card-header">
                      <div>
                        <h3>{user.username}</h3>
                        <span className="user-code">{user.code}</span>
                      </div>
                    </div>
                    
                    <div className="user-links-summary">
                      <span className="links-count">
                        {user.links?.length || 0} lien(s) configuré(s)
                      </span>
                    </div>

                    <div style={{ marginTop: '12px' }}>
                      <details>
                        <summary style={{ 
                          cursor: 'pointer', 
                          color: '#0b109f',
                          fontSize: '13px',
                          fontWeight: '600'
                        }}>
                          📋 Voir les liens
                        </summary>
                        <div style={{ marginTop: '12px' }}>
                          {user.links?.length > 0 ? (
                            user.links.map((link, i) => (
                              <div key={i} style={{
                                padding: '8px',
                                background: '#f9fafb',
                                borderRadius: '6px',
                                marginBottom: '6px',
                                fontSize: '12px'
                              }}>
                                <strong>{link.label}:</strong>{' '}
                                <a href={link.url} target="_blank" style={{ color: '#0b109f' }}>
                                  {link.url.substring(0, 30)}...
                                </a>
                              </div>
                            ))
                          ) : (
                            <p style={{ color: '#9ca3af', fontSize: '12px' }}>
                              Aucun lien configuré
                            </p>
                          )}
                        </div>
                      </details>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminSheets;