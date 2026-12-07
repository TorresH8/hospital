const { Router } = require('express');
const pool = require('../db');
const { envolver } = require('../utilidades');

const router = Router();

router.get(
  '/',
  envolver(async (req, res) => {
    const [filas] = await pool.query(
      'SELECT id, nombre_servicio, descripcion, costo, disponible FROM servicio ORDER BY id',
    );

    res.json(
      filas.map((f) => ({
        id: f.id,
        nombre: f.nombre_servicio,
        descripcion: f.descripcion,
        // DECIMAL llega como texto ("1200.00"); lo convertimos a número.
        costo: f.costo === null ? null : Number(f.costo),
        disponible: Boolean(f.disponible),
      })),
    );
  }),
);

module.exports = router;
