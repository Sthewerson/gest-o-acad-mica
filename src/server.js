import express from "express";
import dotenv from "dotenv";
import { pool } from "./db.js";

dotenv.config();
const app = express();
app.use(express.json());

// Health check
app.get("/ping", (_req, res) => res.json({ ok: true }));

/**
 * 1) Horas semanais por professor
 */
app.get("/api/v1/professores/horas", async (_req, res) => {
  const sql = `
    SELECT
      p.id AS professor_id,
      p.name AS professor,
      d.name AS departamento,
      COALESCE(t.name, '—') AS titulo,
      COUNT(DISTINCT c.id) AS qtd_turmas,
      ROUND(
        SUM(EXTRACT(EPOCH FROM (cs.end_time - cs.start_time))) / 3600.0, 2
      ) AS horas_semanais
    FROM professor p
    JOIN department d       ON d.id = p.department_id
    LEFT JOIN title t       ON t.id = p.title_id
    JOIN subject s          ON s.taught_by = p.id
    JOIN class   c          ON c.subject_id = s.id
    JOIN class_schedule cs  ON cs.class_id  = c.id
    GROUP BY p.id, p.name, d.name, t.name
    ORDER BY horas_semanais DESC, p.id;
  `;
  try {
    const { rows } = await pool.query(sql);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "DB_ERROR", detail: String(e) });
  }
});

/**
 * 2A) Salas com horários ocupados
 */
app.get("/api/v1/salas/ocupados", async (_req, res) => {
  const sql = `
    SELECT
      r.id AS room_id,
      b.name AS predio,
      cs.day_of_week,
      cs.start_time,
      cs.end_time,
      c.id AS class_id,
      s.code AS subject_code,
      p.name AS professor
    FROM class_schedule cs
    JOIN room      r ON r.id = cs.room_id
    JOIN building  b ON b.id = r.building_id
    JOIN class     c ON c.id = cs.class_id
    JOIN subject   s ON s.id = c.subject_id
    JOIN professor p ON p.id = s.taught_by
    ORDER BY r.id, cs.day_of_week, cs.start_time;
  `;
  try {
    const { rows } = await pool.query(sql);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "DB_ERROR", detail: String(e) });
  }
});

/**
 * 2B) Salas com horários livres (gaps calculados em JS)
 * Query params opcionais: ?abre=08:00&fecha=22:00
 */
app.get("/api/v1/salas/livres", async (req, res) => {
  const abre = req.query.abre || "08:00";
  const fecha = req.query.fecha || "22:00";

  try {
    const { rows } = await pool.query(`
      SELECT room_id, day_of_week, start_time, end_time
      FROM class_schedule
    `);

    // helpers de tempo (TIME já vem como "HH:MM:SS" string no pg)
    const toSec = (hhmmss) => {
      const [H, M, S] = String(hhmmss).split(":").map(Number);
      return H * 3600 + M * 60 + (S || 0);
    };
    const toHHMMSS = (s) => {
      const H = String(Math.floor(s / 3600)).padStart(2, "0");
      const M = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
      const S = String(s % 60).padStart(2, "0");
      return `${H}:${M}:${S}`;
    };

    const open = toSec(abre + ":00");
    const close = toSec(fecha + ":00");

    // agrupa por sala/dia
    const buckets = new Map();
    for (const r of rows) {
      const key = `${r.room_id}-${r.day_of_week}`;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push({
        start: toSec(r.start_time),
        end: toSec(r.end_time),
      });
    }

    // calcula gaps
    const livres = [];
    for (const [key, slots] of buckets) {
      const [room_id, day_of_week] = key.split("-").map(Number);
      slots.sort((a, b) => a.start - b.start || a.end - b.end);

      let last = open;
      for (const s of slots) {
        if (s.start > last) {
          livres.push({
            room_id,
            day_of_week,
            free_start: toHHMMSS(last),
            free_end: toHHMMSS(Math.min(s.start, close)),
          });
        }
        last = Math.max(last, s.end);
        if (last >= close) break;
      }
      if (last < close) {
        livres.push({
          room_id,
          day_of_week,
          free_start: toHHMMSS(last),
          free_end: toHHMMSS(close),
        });
      }
    }

    res.json(
      livres.sort(
        (a, b) =>
          a.room_id - b.room_id ||
          a.day_of_week - b.day_of_week ||
          a.free_start.localeCompare(b.free_start)
      )
    );
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "DB_ERROR", detail: String(e) });
  }
});

// 404 amigável
app.use((req, res) => {
  res.status(404).json({
    message: `Cannot ${req.method} ${req.originalUrl}`,
    error: "Not Found",
    statusCode: 404,
  });
});

app.listen(process.env.PORT || 3000, () =>
  console.log(`API em http://localhost:${process.env.PORT || 3000}`)
);
