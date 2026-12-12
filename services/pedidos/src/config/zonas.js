// Zonas de entrega: provincia de Panamá Oeste (distrito -> corregimientos).
// Fuente: división político-administrativa (INEC / Wikipedia). Para agregar una zona, edita SOLO esta lista
// y la copia gemela (frontend/paginas/carrito.html <-> services/pedidos/src/config/zonas.js).
const ZONAS = {
  "Arraiján": [
    "Arraiján",
    "Burunga",
    "Cerro Silvestre",
    "Juan Demóstenes Arosemena",
    "Nuevo Emperador",
    "Santa Clara",
    "Vacamonte",
    "Veracruz",
    "Vista Alegre"
  ],
  "Capira": [
    "Capira",
    "Caimito",
    "Campana",
    "Cermeño",
    "Cirí de Los Sotos",
    "Cirí Grande",
    "El Cacao",
    "La Trinidad",
    "Las Ollas Arriba",
    "Lídice",
    "Santa Rosa",
    "Villa Carmen",
    "Villa Rosario"
  ],
  "Chame": [
    "Chame",
    "Bejuco",
    "Buenos Aires",
    "Cabuya",
    "Chicá",
    "El Líbano",
    "Las Lajas",
    "Nueva Gorgona",
    "Punta Chame",
    "Sajalices",
    "Sorá"
  ],
  "La Chorrera": [
    "La Chorrera",
    "Barrio Balboa",
    "Barrio Colón",
    "Amador",
    "Arosemena",
    "El Arado",
    "El Coco",
    "Feuillet",
    "Guadalupe",
    "Herrera",
    "Hurtado",
    "Iturralde",
    "La Represa",
    "Los Díaz",
    "Mendoza",
    "Obaldía",
    "Playa Leona",
    "Puerto Caimito",
    "Santa Rita"
  ],
  "San Carlos": [
    "San Carlos",
    "El Espino",
    "El Higo",
    "Guayabito",
    "La Ermita",
    "La Laguna",
    "Las Uvas",
    "Los Llanitos",
    "San José"
  ]
};

const corregimientoValido = (distrito, corregimiento) =>
  Object.prototype.hasOwnProperty.call(ZONAS, distrito) && ZONAS[distrito].includes(corregimiento);

module.exports = { ZONAS, corregimientoValido };
