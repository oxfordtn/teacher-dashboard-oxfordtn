// initAdmin.js
import { addUser } from './services/database';

export const initAdminUser = async () => {
  try {
    await addUser({
      code: 'ADMIN001',
      username: 'Administrator',
      links: []
    });
    console.log('Admin user created successfully');
  } catch (error) {
    console.log('Admin user might already exist:', error);
  }
};