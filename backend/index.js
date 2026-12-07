//Importamos las librerias
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import directorioRoutes from './src/rutas/directorio.js';
import especialidadesRoutes from './src/rutas/especialidades.js';
import serviciosRoutes from './src/rutas/servicios.js';
import contactoRoutes from './src/rutas/contacto.js';
import adminRoutes from './src/rutas/admin.js';
//Tenemos que crear el archivo .env y configurar para que se conecte a la base de datos
dotenv.config();

// Carpeta del frontend ya compilado (npm run build)
const DIST = fileURLToPath(new URL('../frontend/dist', import.meta.url));

const app = express();

// El hosting pasa por un proxy: así cada visitante cuenta con su propia IP en el límite de envíos
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());

app.use('/api/directorio', directorioRoutes);
app.use('/api/especialidades', especialidadesRoutes);
app.use('/api/servicios', serviciosRoutes);
app.use('/api/contacto', contactoRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'No encontrado.' }));

// Cualquier otra dirección entrega el frontend (React Router decide la página)
app.use(express.static(DIST));
app.get('/{*ruta}', (req, res) => res.sendFile('index.html', { root: DIST }));

// Cualquier error inesperado responde en JSON, sin mostrar detalles internos
app.use((error, req, res, next) => {
  const estado = error.status >= 400 && error.status < 500 ? error.status : 500;
  if (estado === 500) console.error(error);
  res.status(estado).json({ error: estado === 500 ? 'Error del servidor.' : 'Solicitud no válida.' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});