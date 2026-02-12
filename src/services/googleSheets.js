// src/services/googleSheets.js
const SHEET_ID = process.env.REACT_APP_GOOGLE_SHEETS_ID;
const API_KEY = process.env.REACT_APP_GOOGLE_API_KEY;

const USERS_RANGE = 'users!A2:C';
const LINKS_RANGE = 'links!A2:E';

export const googleSheets = {
  async getUserByCode(code) {
    try {
      // Récupérer l'utilisateur
      const usersUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${USERS_RANGE}?key=${API_KEY}`;
      const usersRes = await fetch(usersUrl);
      const usersData = await usersRes.json();
      
      if (!usersData.values) return null;
      
      const userRow = usersData.values.find(row => row[0] === code);
      if (!userRow) return null;
      
      const user = {
        code: userRow[0],
        username: userRow[1],
        created_at: userRow[2] || new Date().toISOString(),
        links: []
      };
      
      // Récupérer les liens
      const linksUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${LINKS_RANGE}?key=${API_KEY}`;
      const linksRes = await fetch(linksUrl);
      const linksData = await linksRes.json();
      
      if (linksData.values) {
        user.links = linksData.values
          .filter(row => row[0] === code)
          .map(row => ({
            sectionId: row[1],
            subType: row[2] || null,
            label: row[3],
            url: row[4]
          }));
      }
      
      return user;
    } catch (error) {
      console.error('Erreur:', error);
      return null;
    }
  },

  async getAllUsers() {
    try {
      const usersUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${USERS_RANGE}?key=${API_KEY}`;
      const usersRes = await fetch(usersUrl);
      const usersData = await usersRes.json();
      
      if (!usersData.values) return [];
      
      let users = usersData.values.map(row => ({
        code: row[0],
        username: row[1],
        created_at: row[2] || new Date().toISOString(),
        links: []
      }));
      
      users = users.filter(u => u.code !== 'ADMIN001');
      
      const linksUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${LINKS_RANGE}?key=${API_KEY}`;
      const linksRes = await fetch(linksUrl);
      const linksData = await linksRes.json();
      
      if (linksData.values) {
        users.forEach(user => {
          user.links = linksData.values
            .filter(row => row[0] === user.code)
            .map(row => ({
              sectionId: row[1],
              subType: row[2] || null,
              label: row[3],
              url: row[4]
            }));
        });
      }
      
      return users;
    } catch (error) {
      console.error('Erreur:', error);
      return [];
    }
  }
};