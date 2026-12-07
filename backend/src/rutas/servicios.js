import { Router } from 'express';
import pool from '../../db.js';
import { envolver } from '../utilidades.js';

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

export default router;
