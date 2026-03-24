import bcrypt from 'bcryptjs';

// Générer un hash pour "test123"
const password = 'test123';
const hash = bcrypt.hashSync(password, 10);
console.log('Hash pour "test123":', hash);

// Vérifier que le hash fonctionne
const isValid = bcrypt.compareSync(password, hash);
console.log('Vérification:', isValid);

// Générer un hash pour "123456"
const hash2 = bcrypt.hashSync('123456', 10);
console.log('Hash pour "123456":', hash2);
