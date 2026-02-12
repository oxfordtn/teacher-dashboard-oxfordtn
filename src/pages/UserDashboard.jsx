// pages/UserDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/userDashboard.css';

const UserDashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Organiser les liens par section
  const getLinksByCategory = () => {
    const links = currentUser?.links || [];
    
    return {
      folder: links.find(l => l.sectionId === 'folder'),
      calendar: links.find(l => l.sectionId === 'calendar'),
      timetables: links.find(l => l.sectionId === 'timetables'),
      availability: links.filter(l => l.sectionId === 'availability'),
      grades: links.find(l => l.sectionId === 'grades'),
      homework: links.filter(l => l.sectionId === 'homework'),
      reporting: links.filter(l => l.sectionId === 'reporting'),
      activity: links.find(l => l.sectionId === 'activity')
    };
  };

  // Formater l'URL correctement
  const formatUrl = (url) => {
    if (!url) return '#';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `https://${url}`;
  };

  // Rendu du calendrier
  const renderCalendar = () => {
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const weekdayShort = ["M", "T", "W", "T", "F", "S", "S"];

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const todayDate = currentDate.getDate();

    const firstOfMonth = new Date(year, month, 1);
    const firstWeekday = firstOfMonth.getDay();
    const startIndex = (firstWeekday + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return (
      <div className="mini-calendar" aria-label="Current month calendar">
        <div className="mini-calendar-header">
          <span className="month-label">{monthNames[month]}</span>
          <span className="year-label">{year}</span>
        </div>
        <div className="mini-calendar-weekdays">
          {weekdayShort.map((day, index) => (
            <div key={index} className="mini-weekday">{day}</div>
          ))}
        </div>
        <div className="mini-calendar-days">
          {[...Array(startIndex)].map((_, i) => (
            <div key={`empty-${i}`} className="mini-day is-empty"></div>
          ))}
          {[...Array(daysInMonth)].map((_, i) => {
            const day = i + 1;
            return (
              <div 
                key={day} 
                className={`mini-day ${day === todayDate ? 'is-today' : ''}`}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const categories = getLinksByCategory();

  return (
    <div className="dashboard-body">
      <div className="shell">
        {/* Main column */}
        <main className="main">
          <header className="header">
            <div className="profile-chip">
              <span className="profile-dot"></span>
              {currentUser?.username || 'Teacher session'}
            </div>
            <button onClick={handleLogout} className="logout-btn">
              Déconnexion
            </button>
          </header>

          <section className="welcome">
            <div className="welcome-title">
              Bienvenue, {currentUser?.username} !
            </div>
          </section>

          <section className="nav-grid" aria-label="Main navigation">
            {/* My folder */}
            {categories.folder && categories.folder.url && (
              <article className="nav-card">
                <div className="nav-header">
                  <div>
                    <div className="nav-title">My folder</div>
                    <div className="nav-sub">Personal teaching resources and documents.</div>
                  </div>
                  <div className="icon-pill">📂</div>
                </div>
                <div className="nav-actions">
                  <a 
                    className="nav-btn"
                    href={formatUrl(categories.folder.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{categories.folder.label || 'Open'}</span>
                    <span className="arrow">↗</span>
                  </a>
                </div>
              </article>
            )}

            {/* Calendar */}
            {categories.calendar && categories.calendar.url && (
              <article className="nav-card">
                <div className="nav-header">
                  <div>
                    <div className="nav-title">Calendar</div>
                    <div className="nav-sub">Meetings, exams and key school dates.</div>
                  </div>
                  <div className="icon-pill secondary">🗓️</div>
                </div>
                <div className="nav-actions">
                  <a 
                    className="nav-btn secondary"
                    href={formatUrl(categories.calendar.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{categories.calendar.label || 'Open'}</span>
                    <span className="arrow">↗</span>
                  </a>
                </div>
              </article>
            )}

            {/* Timetables */}
            {categories.timetables && categories.timetables.url && (
              <article className="nav-card">
                <div className="nav-header">
                  <div>
                    <div className="nav-title">Timetables</div>
                    <div className="nav-sub">Class schedules and weekly planning.</div>
                  </div>
                  <div className="icon-pill">📅</div>
                </div>
                <div className="nav-actions">
                  <a 
                    className="nav-btn light"
                    href={formatUrl(categories.timetables.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{categories.timetables.label || 'View'}</span>
                    <span className="arrow">↗</span>
                  </a>
                </div>
              </article>
            )}

            {/* Teacher availability & duties */}
            {categories.availability.length > 0 && (
              <article className="nav-card">
                <div className="nav-header">
                  <div>
                    <div className="nav-title">Teacher availability & duties</div>
                    <div className="nav-sub">Separate links for availability and duties.</div>
                  </div>
                  <div className="icon-pill secondary">🧑‍🏫</div>
                </div>
                <div className="sub-links">
                  {categories.availability
                    .filter(link => link.subType === 'availability' && link.url)
                    .map((link, index) => (
                      <a 
                        key={index}
                        className="sub-link"
                        href={formatUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label || 'Availability'}
                      </a>
                    ))}
                  {categories.availability
                    .filter(link => link.subType === 'duties' && link.url)
                    .map((link, index) => (
                      <a 
                        key={index}
                        className="sub-link secondary"
                        href={formatUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label || 'Duties'}
                      </a>
                    ))}
                </div>
              </article>
            )}

            {/* Grades */}
            {categories.grades && categories.grades.url && (
              <article className="nav-card">
                <div className="nav-header">
                  <div>
                    <div className="nav-title">Grades</div>
                    <div className="nav-sub">Grade entry and reports.</div>
                  </div>
                  <div className="icon-pill">📊</div>
                </div>
                <div className="nav-actions">
                  <a 
                    className="nav-btn"
                    href={formatUrl(categories.grades.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{categories.grades.label || 'Open'}</span>
                    <span className="arrow">↗</span>
                  </a>
                </div>
              </article>
            )}

            {/* Homework & assessments schedule */}
            {categories.homework.length > 0 && (
              <article className="nav-card">
                <div className="nav-header">
                  <div>
                    <div className="nav-title">Homework & assessments schedule</div>
                    <div className="nav-sub">Homework schedule, end of term, letters.</div>
                  </div>
                  <div className="icon-pill secondary">📚</div>
                </div>
                <div className="sub-links">
                  {categories.homework
                    .filter(link => link.subType === 'homework' && link.url)
                    .map((link, index) => (
                      <a 
                        key={index}
                        className="sub-link"
                        href={formatUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label || 'Homework schedule'}
                      </a>
                    ))}
                  {categories.homework
                    .filter(link => link.subType === 'term' && link.url)
                    .map((link, index) => (
                      <a 
                        key={index}
                        className="sub-link secondary"
                        href={formatUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label || 'End of term'}
                      </a>
                    ))}
                  {categories.homework
                    .filter(link => link.subType === 'letters' && link.url)
                    .map((link, index) => (
                      <a 
                        key={index}
                        className="sub-link light"
                        href={formatUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label || 'Letters'}
                      </a>
                    ))}
                </div>
              </article>
            )}

            {/* Reporting forms */}
            {categories.reporting.length > 0 && (
              <article className="nav-card">
                <div className="nav-header">
                  <div>
                    <div className="nav-title">Reporting forms</div>
                    <div className="nav-sub">Absence, leave, incident and IT reports.</div>
                  </div>
                  <div className="icon-pill">📄</div>
                </div>
                <div className="sub-links">
                  {categories.reporting
                    .filter(link => link.subType === 'absence' && link.url)
                    .map((link, index) => (
                      <a 
                        key={index}
                        className="sub-link"
                        href={formatUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label || 'Absence form'}
                      </a>
                    ))}
                  {categories.reporting
                    .filter(link => link.subType === 'leave' && link.url)
                    .map((link, index) => (
                      <a 
                        key={index}
                        className="sub-link secondary"
                        href={formatUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label || 'Leave form'}
                      </a>
                    ))}
                  {categories.reporting
                    .filter(link => link.subType === 'incident' && link.url)
                    .map((link, index) => (
                      <a 
                        key={index}
                        className="sub-link light"
                        href={formatUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label || 'Incident report'}
                      </a>
                    ))}
                </div>
              </article>
            )}

            {/* Activity */}
            {categories.activity && categories.activity.url && (
              <article className="nav-card">
                <div className="nav-header">
                  <div>
                    <div className="nav-title">Activity</div>
                    <div className="nav-sub">School events, activities and extra programmes.</div>
                  </div>
                  <div className="icon-pill secondary">🎉</div>
                </div>
                <div className="nav-actions">
                  <a 
                    className="nav-btn secondary"
                    href={formatUrl(categories.activity.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{categories.activity.label || 'View'}</span>
                    <span className="arrow">↗</span>
                  </a>
                </div>
              </article>
            )}

            {/* Message si aucun lien configuré */}
            {!categories.folder && !categories.calendar && !categories.timetables && 
             categories.availability.length === 0 && !categories.grades && 
             categories.homework.length === 0 && categories.reporting.length === 0 && 
             !categories.activity && (
              <div className="no-links-message">
                <p>Aucun lien n'a été configuré pour votre compte.</p>
                <p>Veuillez contacter l'administrateur.</p>
              </div>
            )}
          </section>
        </main>

        {/* Side column */}
        <aside className="side">
          <div className="side-top">
            <div className="side-title">
              Welcome
            </div>
            <p className="side-text">
              For any question or reporting, please contact
              <br />
              <strong>it@oxfordtunisia.com</strong>.
            </p>
          </div>

          <div className="side-bottom">
            {renderCalendar()}
          </div>
        </aside>
      </div>

      <footer>
        <span>Developed by IT Oxford</span> – All rights are reserved.
      </footer>
    </div>
  );
};

export default UserDashboard;