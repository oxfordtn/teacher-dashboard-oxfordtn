// src/test-sheet.js
import { googleSheets } from './services/googleSheets';

async function testSheet() {
  console.log('🔍 TEST DE CONNEXION GOOGLE SHEETS...');
  console.log('📊 Sheet ID:', process.env.REACT_APP_GOOGLE_SHEETS_ID);
  console.log('🔑 API Key:', process.env.REACT_APP_GOOGLE_API_KEY ? '✅ Présente' : '❌ Manquante');
  
  try {
    // Test 1: Lire les utilisateurs
    console.log('\n1️⃣ Test de lecture des utilisateurs...');
    const users = await googleSheets.getAllUsers();
    console.log(`✅ ${users.length} utilisateurs trouvés`);
    
    // Test 2: Chercher l'admin
    console.log('\n2️⃣ Test de recherche admin...');
    const admin = await googleSheets.getUserByCode('ADMIN001');
    console.log(admin ? '✅ Admin trouvé' : '❌ Admin non trouvé');
    
    // Test 3: Chercher un professeur
    console.log('\n3️⃣ Test de recherche professeur...');
    const teacher = await googleSheets.getUserByCode('TEACH001');
    console.log(teacher ? `✅ Professeur trouvé: ${teacher.username}` : '❌ Professeur non trouvé');
    if (teacher) {
      console.log(`📚 Liens: ${teacher.links.length}`);
    }
    
  } catch (error) {
    console.error('❌ ERREUR:', error);
  }
}

testSheet();