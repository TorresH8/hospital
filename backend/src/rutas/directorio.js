import { Router } from 'express';
import pool from '../../db.js';
import { envolver } from '../utilidades.js';

const router = Router();

router.get(
  '/',
  envolver(async (req, res) => {
    const [filas] = await pool.query(
      `SELECT di.id,
              d.id AS doctor_id,
              d.nombre,
              d.apellido,
              e.nombre_especialidad AS especialidad,
              di.consultorio,
              d.telefono,
              d.correo,
              d.horario
         FROM directorio di
         JOIN doctor d ON d.id = di.doctor_id
         JOIN especialista e ON e.id = d.especialista_id
        WHERE di.estado_activo = TRUE
        ORDER BY e.nombre_especialidad, d.apellido, d.nombre`,
    );

    res.json(
      filas.map((f) => ({
        id: f.id,
        doctorId: f.doctor_id,
        nombre: f.nombre,
        apellido: f.apellido,
        especialidad: f.especialidad,
        consultorio: f.consultorio,
        telefono: f.telefono,
        correo: f.correo,
        horario: f.horario,
      })),
    );
  }),
);

export default router;
