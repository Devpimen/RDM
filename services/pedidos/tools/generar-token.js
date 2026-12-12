// Genera un token de prueba para Postman. Uso (desde services/pedidos):
//   JWT_SECRET=<el de tu .env> node tools/generar-token.js admin 1
// Los argumentos son el rol (usuario | admin | asistente) y el id de la cuenta.
const jwt = require('jsonwebtoken');

const [rol = 'admin', id = '1'] = process.argv.slice(2);
if (!process.env.JWT_SECRET) { console.error('Falta JWT_SECRET'); process.exit(1); }
console.log(jwt.sign({ id: Number(id), rol }, process.env.JWT_SECRET, { expiresIn: '8h' }));
