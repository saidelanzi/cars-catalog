const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

async function getBrandWithModels(brandId) {
  const brandRes = await db.query('SELECT id, name FROM brands WHERE id = $1', [brandId]);
  if (brandRes.rows.length === 0) return null;
  const brand = brandRes.rows[0];
  const modelsRes = await db.query('SELECT id, name FROM models WHERE brand_id = $1', [brandId]);
  const models = [];
  for (const m of modelsRes.rows) {
    const yearsRes = await db.query('SELECT year FROM model_years WHERE model_id = $1 ORDER BY year', [m.id]);
    models.push({ id: m.id, name: m.name, years: yearsRes.rows.map(r => r.year) });
  }
  brand.models = models;
  return brand;
}

// GET /api/brands
app.get('/api/brands', async (req, res) => {
  try {
    const brandsRes = await db.query('SELECT id, name FROM brands ORDER BY name');
    const brands = [];
    for (const b of brandsRes.rows) {
      const modelsRes = await db.query('SELECT id, name FROM models WHERE brand_id = $1', [b.id]);
      const models = [];
      for (const m of modelsRes.rows) {
        const yearsRes = await db.query('SELECT year FROM model_years WHERE model_id = $1 ORDER BY year', [m.id]);
        models.push({ id: m.id, name: m.name, years: yearsRes.rows.map(r => r.year) });
      }
      brands.push({ id: b.id, name: b.name, models });
    }
    res.json(brands);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/brands
app.post('/api/brands', async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const info = await db.query('INSERT INTO brands (name) VALUES ($1) RETURNING id', [name]);
    const brand = await getBrandWithModels(info.rows[0].id);
    res.status(201).json(brand);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// PUT /api/brands/:id
app.put('/api/brands/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    await db.query('UPDATE brands SET name = $1 WHERE id = $2', [name, id]);
    const brand = await getBrandWithModels(id);
    res.json(brand);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// DELETE /api/brands/:id
app.delete('/api/brands/:id', async (req, res) => {
  const id = Number(req.params.id);
  await db.query('DELETE FROM brands WHERE id = $1', [id]);
  res.status(204).end();
});

// POST model
app.post('/api/brands/:brandId/models', async (req, res) => {
  const brandId = Number(req.params.brandId);
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const info = await db.query('INSERT INTO models (brand_id, name) VALUES ($1, $2) RETURNING id', [brandId, name]);
    res.status(201).json({ id: info.rows[0].id, name, years: [] });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// PUT model
app.put('/api/brands/:brandId/models/:modelId', async (req, res) => {
  const modelId = Number(req.params.modelId);
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  await db.query('UPDATE models SET name = $1 WHERE id = $2', [name, modelId]);
  res.json({ id: modelId, name });
});

// DELETE model
app.delete('/api/brands/:brandId/models/:modelId', async (req, res) => {
  const modelId = Number(req.params.modelId);
  await db.query('DELETE FROM models WHERE id = $1', [modelId]);
  res.status(204).end();
});

// POST year
app.post('/api/brands/:brandId/models/:modelId/years', async (req, res) => {
  const modelId = Number(req.params.modelId);
  const { year } = req.body;
  if (!year || Number.isNaN(Number(year))) return res.status(400).json({ error: 'year required' });
  try {
    await db.query('INSERT INTO model_years (model_id, year) VALUES ($1, $2)', [modelId, Number(year)]);
    const yearsRes = await db.query('SELECT year FROM model_years WHERE model_id = $1 ORDER BY year', [modelId]);
    res.status(201).json({ modelId, years: yearsRes.rows.map(r => r.year) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// DELETE year
app.delete('/api/brands/:brandId/models/:modelId/years/:year', async (req, res) => {
  const modelId = Number(req.params.modelId);
  const year = Number(req.params.year);
  await db.query('DELETE FROM model_years WHERE model_id = $1 AND year = $2', [modelId, year]);
  res.status(204).end();
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('API (Postgres) listening on', PORT));
