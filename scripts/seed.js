const http = require('http');

const BASE_URL = 'http://localhost:3002/bp/products';

const products = [];
for (let i = 1; i <= 50; i++) {
  const date = new Date();
  date.setDate(date.getDate() + i);
  const releaseDate = date.toISOString().split('T')[0];
  
  const revDate = new Date(date);
  revDate.setFullYear(revDate.getFullYear() + 1);
  const revisionDate = revDate.toISOString().split('T')[0];

  products.push({
    id: `prod-${i.toString().padStart(3, '0')}`,
    name: `Producto Financiero ${i}`,
    description: `Descripción detallada para el producto financiero número ${i}, ideal para ahorros y crédito.`,
    logo: `https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Old_Visa_Logo.svg/1280px-Old_Visa_Logo.svg.png`,
    date_release: releaseDate,
    date_revision: revisionDate
  });
}

function postProduct(product) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(product);
    const options = {
      hostname: 'localhost',
      port: 3002,
      path: '/bp/products',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(body);
        } else {
          reject(new Error(`Status: ${res.statusCode}, Body: ${body}`));
        }
      });
    });

    req.on('error', (err) => reject(err));
    req.write(data);
    req.end();
  });
}

async function seed() {
  console.log('--- Iniciando Seed de 50 productos (Native HTTP) ---');
  
  for (const product of products) {
    try {
      await postProduct(product);
      console.log(`✅ Producto creado: ${product.id}`);
    } catch (err) {
      console.error(`❌ Error creando ${product.id}:`, err.message);
    }
  }
  
  console.log('--- Proceso de Seed finalizado ---');
}

seed();
