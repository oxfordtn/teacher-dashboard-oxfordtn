// components/PrivateRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, role }) => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  if (role === 'admin' && currentUser.code !== 'ADMIN001') {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

export default PrivateRoute;