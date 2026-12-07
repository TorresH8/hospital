const { Router } = require('express');
const pool = require('../db');
const { envolver } = require('../utilidades');

const router = Router();


router.get(
  '/',
  envolver(async (req, res) => {
    const [filas] = await pool.query(
      'SELECT id, nombre_especialidad, descripcion FROM especialista ORDER BY nombre_especialidad',
    );

    res.json(
      filas.map((f) => ({
        id: f.id,
        nombre: f.nombre_especialidad,
        descripcion: f.descripcion,
      })),
    );
  }),
);

module.exports = router;
