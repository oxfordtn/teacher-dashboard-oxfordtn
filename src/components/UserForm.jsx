// components/UserForm.jsx
import React, { useState, useEffect } from 'react';

const DEFAULT_SECTIONS = [
  { 
    id: 'folder', 
    label: 'My folder', 
    icon: '📂', 
    type: 'single',
    defaultLabel: 'Open'
  },
  { 
    id: 'calendar', 
    label: 'Calendar', 
    icon: '🗓️', 
    type: 'single',
    defaultLabel: 'Open'
  },
  { 
    id: 'timetables', 
    label: 'Timetables', 
    icon: '📅', 
    type: 'single',
    defaultLabel: 'View'
  },
  { 
    id: 'availability', 
    label: 'Teacher availability & duties', 
    icon: '🧑‍🏫', 
    type: 'double',
    subLinks: [
      { id: 'availability', label: 'Availability', defaultLabel: 'Availability' },
      { id: 'duties', label: 'Duties', defaultLabel: 'Duties' }
    ]
  },
  { 
    id: 'grades', 
    label: 'Grades', 
    icon: '📊', 
    type: 'single',
    defaultLabel: 'Open'
  },
  { 
    id: 'homework', 
    label: 'Homework & assessments schedule', 
    icon: '📚', 
    type: 'triple',
    subLinks: [
      { id: 'homework', label: 'Homework schedule', defaultLabel: 'Homework schedule' },
      { id: 'term', label: 'End of term', defaultLabel: 'End of term' },
      { id: 'letters', label: 'Letters', defaultLabel: 'Letters' }
    ]
  },
  { 
    id: 'reporting', 
    label: 'Reporting forms', 
    icon: '📄', 
    type: 'triple',
    subLinks: [
      { id: 'absence', label: 'Absence form', defaultLabel: 'Absence form' },
      { id: 'leave', label: 'Leave form', defaultLabel: 'Leave form' },
      { id: 'incident', label: 'Incident report', defaultLabel: 'Incident report' }
    ]
  },
  { 
    id: 'activity', 
    label: 'Activity', 
    icon: '🎉', 
    type: 'single',
    defaultLabel: 'View'
  }
];

const UserForm = ({ user, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    code: '',
    username: '',
    links: []
  });

  useEffect(() => {
    if (user) {
      setFormData({
        code: user.code,
        username: user.username,
        links: user.links || []
      });
    }
  }, [user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const updateLink = (sectionId, url, subType = null) => {
    const section = DEFAULT_SECTIONS.find(s => s.id === sectionId);
    
    setFormData(prev => {
      let newLinks = [...prev.links];
      
      // Supprimer l'ancien lien s'il existe
      newLinks = newLinks.filter(l => 
        !(l.sectionId === sectionId && (subType ? l.subType === subType : true))
      );
      
      // Ajouter le nouveau lien si l'URL n'est pas vide
      if (url && url.trim()) {
        let urlValue = url.trim();
        if (!urlValue.startsWith('http://') && !urlValue.startsWith('https://')) {
          urlValue = 'https://' + urlValue;
        }
        
        const linkData = {
          sectionId,
          url: urlValue,
          label: subType ? 
            section.subLinks.find(s => s.id === subType)?.defaultLabel : 
            section.defaultLabel,
          ...(subType && { subType })
        };
        
        newLinks.push(linkData);
      }
      
      return { ...prev, links: newLinks };
    });
  };

  const getLinkUrl = (sectionId, subType = null) => {
    const link = formData.links.find(l => 
      l.sectionId === sectionId && (subType ? l.subType === subType : true)
    );
    return link?.url || '';
  };

  return (
    <form onSubmit={handleSubmit} className="user-form">
      <div className="form-group">
        <label>Code d'accès *</label>
        <input
          type="text"
          value={formData.code}
          onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
          required
          disabled={!!user}
          placeholder="Ex: TEACHER001"
        />
      </div>

      <div className="form-group">
        <label>Nom de l'utilisateur *</label>
        <input
          type="text"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          required
          placeholder="Ex: Mme Dupont"
        />
      </div>

      <div className="form-section-links">
        <h3>Configuration des liens</h3>
        <p className="section-hint">Remplissez les URLs pour chaque section (laissez vide pour ne pas afficher)</p>
        
        {DEFAULT_SECTIONS.map(section => (
          <div key={section.id} className="section-config">
            <div className="section-config-header">
              <span className="section-icon">{section.icon}</span>
              <h4>{section.label}</h4>
            </div>
            
            {section.type === 'single' && (
              <div className="link-config">
                <input
                  type="url"
                  placeholder={`URL pour ${section.label}`}
                  value={getLinkUrl(section.id)}
                  onChange={(e) => updateLink(section.id, e.target.value)}
                />
              </div>
            )}
            
            {section.type === 'double' && section.subLinks.map(sub => (
              <div key={sub.id} className="link-config with-label">
                <span className="sub-label">{sub.label}:</span>
                <input
                  type="url"
                  placeholder={`URL pour ${sub.label}`}
                  value={getLinkUrl(section.id, sub.id)}
                  onChange={(e) => updateLink(section.id, e.target.value, sub.id)}
                />
              </div>
            ))}
            
            {section.type === 'triple' && section.subLinks.map(sub => (
              <div key={sub.id} className="link-config with-label">
                <span className="sub-label">{sub.label}:</span>
                <input
                  type="url"
                  placeholder={`URL pour ${sub.label}`}
                  value={getLinkUrl(section.id, sub.id)}
                  onChange={(e) => updateLink(section.id, e.target.value, sub.id)}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="form-actions">
        <button type="submit" className="submit-btn">
          {user ? 'Mettre à jour' : 'Créer utilisateur'}
        </button>
        <button type="button" onClick={onCancel} className="cancel-btn">
          Annuler
        </button>
      </div>
    </form>
  );
};

export default UserForm;