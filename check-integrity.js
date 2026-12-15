import crypto from 'crypto';
import fs from 'fs';

// Эталонный манифест
const manifest = {
    'src/App.jsx': 'd4c146a45c640e945f2703ca58acc26222e0e0916aecebda3f98d1ef0c772345',
    'src/store/useStore.js': 'c969aa4e013d31086075b05c9b2cb65a05f9ba42939ed5b2cd66257dc382fc8d',
    'backend/server.js': 'b237fe48fba3d7ee299b052e23fde20227ceb3154c1007115ccfd2677c1edd19',
    'package.json': '30b09b3a7e2b6df2a458689e01af3a52785678d2c4ab3ae72bca872d13107b9d'
};

function getHash(filePath) {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        return crypto.createHash('sha256').update(fileBuffer).digest('hex');
    } catch (error) {
        return null; 
    }
}

console.log('--- ПРОВЕРКА ЦЕЛОСТНОСТИ ПРОЕКТА ---');

for (const [file, expectedHash] of Object.entries(manifest)) {
    const currentHash = getHash(file);
    
    if (currentHash === null) {
        console.log(`[ОТСУТСТВУЕТ] ${file} - Файл не найден!`);
    } else if (currentHash === expectedHash) {
        console.log(`[OK] ${file} - Целостность не нарушена`);
    } else {
        console.log(`[НАРУШЕНИЕ] ${file} - Файл был изменен!`);
    }
}