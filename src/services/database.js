// src/services/database.js
import { googleSheets } from './googleSheets';

export const initDB = async () => {
  console.log('✅ Google Sheets API connected');
  return Promise.resolve();
};

export const getUserByCode = async (code) => {
  return await googleSheets.getUserByCode(code);
};

export const getUsers = async () => {
  return await googleSheets.getAllUsers();
};

// ❌ Désactivé - Lecture seule
export const addUser = async () => {
  throw new Error('⚠️ Ajoutez les utilisateurs DIRECTEMENT dans Google Sheets');
};

export const updateUser = async () => {
  throw new Error('⚠️ Modifiez les utilisateurs DIRECTEMENT dans Google Sheets');
};

export const deleteUser = async () => {
  throw new Error('⚠️ Supprimez les utilisateurs DIRECTEMENT dans Google Sheets');
};