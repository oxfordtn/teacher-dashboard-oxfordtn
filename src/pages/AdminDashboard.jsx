// pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUsers, addUser, updateUser, deleteUser } from '../services/database';
import UserForm from '../components/UserForm';
import '../styles/admin.css';

const DEFAULT_SECTIONS = [
  { id: 'folder', label: 'My folder', icon: '📂', type: 'single' },
  { id: 'calendar', label: 'Calendar', icon: '🗓️', type: 'single' },
  { id: 'timetables', label: 'Timetables', icon: '📅', type: 'single' },
  { id: 'availability', label: 'Teacher availability & duties', icon: '🧑‍🏫', type: 'double' },
  { id: 'grades', label: 'Grades', icon: '📊', type: 'single' },
  { id: 'homework', label: 'Homework & assessments schedule', icon: '📚', type: 'triple' },
  { id: 'reporting', label: 'Reporting forms', icon: '📄', type: 'triple' },
  { id: 'activity', label: 'Activity', icon: '🎉', type: 'single' }
];

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const usersData = await getUsers();
      setUsers(usersData.filter(u => u.code !== 'ADMIN001'));
    } catch (error) {
      console.error('Error loading users:', error);
    }
    setLoading(false);
  };

  const handleAddUser = async (userData) => {
    try {
      await addUser(userData);
      await loadUsers();
      setShowForm(false);
    } catch (error) {
      console.error('Error adding user:', error);
      alert('Erreur: Ce code d\'accès existe déjà');
    }
  };

  const handleUpdateUser = async (code, userData) => {
    try {
      await updateUser(code, userData);
      await loadUsers();
      setEditingUser(null);
      setShowForm(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleDeleteUser = async (code) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await deleteUser(code);
        await loadUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Erreur lors de la suppression');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const viewUserLinks = (user) => {
    setSelectedUser(user);
    setShowForm(false);
    setEditingUser(null);
  };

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
          <button 
            className={`nav-button ${!showForm && !editingUser && !selectedUser ? 'active' : ''}`}
            onClick={() => {
              setShowForm(false);
              setEditingUser(null);
              setSelectedUser(null);
            }}
          >
            📊 Tableau de bord
          </button>
          <button 
            className={`nav-button ${showForm && !editingUser ? 'active' : ''}`}
            onClick={() => {
              setShowForm(true);
              setEditingUser(null);
              setSelectedUser(null);
            }}
          >
            ➕ Nouvel utilisateur
          </button>
          <button className="nav-button logout" onClick={handleLogout}>
            🚪 Déconnexion
          </button>
        </nav>
        
        <div className="sidebar-footer">
          <p>IT Oxford - v1.0</p>
        </div>
      </aside>

      <main className="admin-main">
        {showForm || editingUser ? (
          <div className="form-section">
            <h2>{editingUser ? 'Modifier utilisateur' : 'Créer un utilisateur'}</h2>
            <UserForm 
              user={editingUser}
              onSubmit={editingUser ? 
                (data) => handleUpdateUser(editingUser.code, data) : 
                handleAddUser
              }
              onCancel={() => {
                setShowForm(false);
                setEditingUser(null);
                setSelectedUser(null);
              }}
            />
          </div>
        ) : selectedUser ? (
          <div className="user-detail-section">
            <div className="detail-header">
              <button className="back-button" onClick={() => setSelectedUser(null)}>
                ← Retour
              </button>
              <h2>Liens de {selectedUser.username}</h2>
              <span className="user-code-detail">Code: {selectedUser.code}</span>
            </div>
            
            <div className="links-preview">
              {DEFAULT_SECTIONS.map(section => {
                const userLink = selectedUser.links?.find(l => l.sectionId === section.id);
                
                return (
                  <div key={section.id} className="section-preview">
                    <div className="section-header">
                      <span className="section-icon">{section.icon}</span>
                      <h3>{section.label}</h3>
                    </div>
                    
                    {section.type === 'single' && (
                      <div className="link-preview-item">
                        {userLink ? (
                          <a href={userLink.url} target="_blank" rel="noopener noreferrer">
                            {userLink.label || 'Lien'}
                          </a>
                        ) : (
                          <span className="no-link">Aucun lien configuré</span>
                        )}
                      </div>
                    )}
                    
                    {section.type === 'double' && (
                      <div className="link-preview-grid">
                        {['Availability', 'Duties'].map((type, index) => {
                          const link = selectedUser.links?.find(
                            l => l.sectionId === section.id && l.subType === type.toLowerCase()
                          );
                          return (
                            <div key={index} className="link-preview-item">
                              <span className="link-label">{type}:</span>
                              {link ? (
                                <a href={link.url} target="_blank" rel="noopener noreferrer">
                                  {link.label || type}
                                </a>
                              ) : (
                                <span className="no-link">Non configuré</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    
                    {section.type === 'triple' && section.id === 'homework' && (
                      <div className="link-preview-grid">
                        {['Homework schedule', 'End of term', 'Letters'].map((type, index) => {
                          const link = selectedUser.links?.find(
                            l => l.sectionId === section.id && l.subType === type.toLowerCase()
                          );
                          return (
                            <div key={index} className="link-preview-item">
                              <span className="link-label">{type}:</span>
                              {link ? (
                                <a href={link.url} target="_blank" rel="noopener noreferrer">
                                  {link.label || type}
                                </a>
                              ) : (
                                <span className="no-link">Non configuré</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    
                    {section.type === 'triple' && section.id === 'reporting' && (
                      <div className="link-preview-grid">
                        {['Absence form', 'Leave form', 'Incident report'].map((type, index) => {
                          const link = selectedUser.links?.find(
                            l => l.sectionId === section.id && l.subType === type.toLowerCase()
                          );
                          return (
                            <div key={index} className="link-preview-item">
                              <span className="link-label">{type}:</span>
                              {link ? (
                                <a href={link.url} target="_blank" rel="noopener noreferrer">
                                  {link.label || type}
                                </a>
                              ) : (
                                <span className="no-link">Non configuré</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            
            <div className="detail-actions">
              <button 
                className="edit-user-btn"
                onClick={() => {
                  setEditingUser(selectedUser);
                  setSelectedUser(null);
                }}
              >
                Modifier les liens
              </button>
            </div>
          </div>
        ) : (
          <div className="users-section">
            <div className="section-header">
              <h2>Gestion des utilisateurs</h2>
              <button className="add-button" onClick={() => setShowForm(true)}>
                + Nouvel utilisateur
              </button>
            </div>
            
            {loading ? (
              <div className="loading">Chargement...</div>
            ) : (
              <div className="users-grid">
                {users.length === 0 ? (
                  <div className="no-users">
                    Aucun utilisateur trouvé. Créez votre premier utilisateur !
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
                      
                      <div className="user-actions">
                        <button 
                          className="view-button"
                          onClick={() => viewUserLinks(user)}
                        >
                          Voir détails
                        </button>
                        <button 
                          className="edit-button"
                          onClick={() => setEditingUser(user)}
                        >
                          Modifier
                        </button>
                        <button 
                          className="delete-button"
                          onClick={() => handleDeleteUser(user.code)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;