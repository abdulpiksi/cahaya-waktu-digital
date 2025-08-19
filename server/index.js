import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';

const app = express();
const PORT = process.env.PORT || 3001;
const MEDIA_DIR = process.env.MEDIA_DIR || path.resolve(process.cwd(), 'media', 'slideshow');
const API_PREFIX = '/api';

// Ensure media dir exists
fs.mkdirSync(MEDIA_DIR, { recursive: true });

app.use(cors());
app.use(express.json());

// Static serving for media
app.use('/media', express.static(MEDIA_DIR));

// Init SQLite
const DB_PATH = path.resolve(process.cwd(), 'data', 'app.sqlite');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new Database(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS cctv_settings (
    id TEXT PRIMARY KEY,
    url TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS prayer_schedule (
    city_id TEXT NOT NULL,
    date TEXT NOT NULL,
    fajr TEXT,
    dhuhr TEXT,
    asr TEXT,
    maghrib TEXT,
    isha TEXT,
    imsak TEXT,
    terbit TEXT,
    dhuha TEXT,
    lokasi TEXT,
    daerah TEXT,
    PRIMARY KEY (city_id, date)
  );
`);


// Settings: selected city table
db.exec(`
  CREATE TABLE IF NOT EXISTS selected_city (
    id TEXT PRIMARY KEY,
    city_id TEXT NOT NULL,
    city_name TEXT NOT NULL
  );
`);

// Helper: build file list
function listMediaFiles() {
  const extsImage = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
  const extsVideo = ['.mp4', '.webm', '.ogg'];
  const files = fs.readdirSync(MEDIA_DIR, { withFileTypes: true })
    .filter(d => d.isFile())
    .map(d => d.name)
    .filter(name => {
      const ext = path.extname(name).toLowerCase();
      return extsImage.includes(ext) || extsVideo.includes(ext);
    })
    .sort((a, b) => a.localeCompare(b));

  return files.map((name, idx) => {
    const ext = path.extname(name).toLowerCase();
    const isVideo = ['.mp4', '.webm', '.ogg'].includes(ext);
    return {
      id: String(idx + 1),
      url: `/media/${encodeURIComponent(name)}`,
      type: isVideo ? 'video' : 'image',
      name
    };
  });
}

// CCTV endpoints
app.get(`${API_PREFIX}/cctv`, (req, res) => {
  const row = db.prepare('SELECT url FROM cctv_settings WHERE id = ?').get('default');
  res.json({ url: row?.url || '' });
});

app.put(`${API_PREFIX}/cctv`, (req, res) => {
  const { url } = req.body || {};
  if (typeof url !== 'string') {
    return res.status(400).json({ error: 'Invalid url' });
  }
  db.prepare('INSERT INTO cctv_settings(id, url) VALUES(?, ?) ON CONFLICT(id) DO UPDATE SET url=excluded.url')
    .run('default', url);
  res.json({ ok: true });
});

// Prayer schedule endpoint (cache+fetch)
app.get(`${API_PREFIX}/prayer`, async (req, res) => {
  try {
    const { cityId, date } = req.query;
    if (!cityId || !date) return res.status(400).json({ error: 'cityId and date are required' });

    const cached = db.prepare('SELECT * FROM prayer_schedule WHERE city_id = ? AND date = ?').get(cityId, date);
    if (cached) {
      return res.json({ status: true, data: cached });
    }

    const apiUrl = `https://api.myquran.com/v2/sholat/jadwal/${cityId}/${date}`;
    const r = await fetch(apiUrl);
    if (!r.ok) throw new Error(`API error ${r.status}`);
    const data = await r.json();

    if (!data?.status) return res.status(502).json({ error: 'Upstream API error' });

    const jadwal = data.data.jadwal;
    const row = {
      city_id: String(cityId),
      date: String(date),
      fajr: jadwal.subuh,
      dhuhr: jadwal.dzuhur,
      asr: jadwal.ashar,
      maghrib: jadwal.maghrib,
      isha: jadwal.isya,
      imsak: jadwal.imsak,
      terbit: jadwal.terbit,
      dhuha: jadwal.dhuha,
      lokasi: data.data.lokasi,
      daerah: data.data.daerah
    };

    db.prepare(`INSERT INTO prayer_schedule(
      city_id, date, fajr, dhuhr, asr, maghrib, isha, imsak, terbit, dhuha, lokasi, daerah
    ) VALUES (@city_id, @date, @fajr, @dhuhr, @asr, @maghrib, @isha, @imsak, @terbit, @dhuha, @lokasi, @daerah)
    ON CONFLICT(city_id, date) DO UPDATE SET
      fajr=excluded.fajr, dhuhr=excluded.dhuhr, asr=excluded.asr, maghrib=excluded.maghrib, isha=excluded.isha,
      imsak=excluded.imsak, terbit=excluded.terbit, dhuha=excluded.dhuha, lokasi=excluded.lokasi, daerah=excluded.daerah
    `).run(row);

    res.json({ status: true, data: row });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Selected city endpoints
app.get(`${API_PREFIX}/settings/city`, (req, res) => {
  const row = db.prepare('SELECT city_id, city_name FROM selected_city WHERE id = ?').get('default');
  if (!row) return res.json({ id: 'default', cityId: '', cityName: '' });
  res.json({ id: 'default', cityId: row.city_id, cityName: row.city_name });
});

app.put(`${API_PREFIX}/settings/city`, (req, res) => {
  const { cityId, cityName } = req.body || {};
  if (typeof cityId !== 'string' || typeof cityName !== 'string') {
    return res.status(400).json({ error: 'Invalid cityId/cityName' });
  }
  db.prepare(
    `INSERT INTO selected_city(id, city_id, city_name) VALUES(?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET city_id=excluded.city_id, city_name=excluded.city_name`
  ).run('default', cityId, cityName);
  res.json({ ok: true });
});

// Media listing
app.get(`${API_PREFIX}/media`, (req, res) => {
  const items = listMediaFiles();
  res.json(items);
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  console.log(`Media dir: ${MEDIA_DIR}`);
});

