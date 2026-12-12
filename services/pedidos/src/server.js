const app = require('./app');
const { puerto } = require('./config/env');

app.listen(puerto, () => {
  console.log('Servicio pedidos escuchando en el puerto ' + puerto);
});
