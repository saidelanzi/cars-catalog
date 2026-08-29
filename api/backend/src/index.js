const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Helpers
function getBrandWithModels(brandId){
  const brand = db.prepare('SELECT id, name FROM brands WHERE id = ?').get(brandId);
  if(!brand) return null;
  const models = db.prepare('SELECT id, name FROM models WHERE brand_id = ?').all(brandId);
  for(const m of models){
    const years = db.prepare('SELECT year FROM model_years WHERE model_id = ? ORDER BY year').all(m.id).map(r=>r.year);
    m.years = years;
  }
  brand.models = models;
  return brand;
}

// GET /api/brands
app.get('/api/brands', (req, res) => {
  const brands = db.prepare('SELECT id, name FROM brands ORDER BY name').all();
  for(const b of brands){
    const models = db.prepare('SELECT id, name FROM models WHERE brand_id = ?').all(b.id);
    b.models = models.map(m => ({ id: m.id, name: m.name, years: db.prepare('SELECT year FROM model_years WHERE model_id = ? ORDER BY year').all(m.id).map(r=>r.year) }));
  }
  res.json(brands);
});

// POST /api/brands
app.post('/api/brands', (req, res) => {
  const { name } = req.body;
  if(!name) return res.status(400).json({ error: 'name required' });
  try{
    const info = db.prepare('INSERT INTO brands (name) VALUES (?)').run(name);
    const brand = getBrandWithModels(info.lastInsertRowid);
    res.status(201).json(brand);
  }catch(e){
    res.status(400).json({ error: e.message });
  }
});

// PUT /api/brands/:id
app.put('/api/brands/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name } = req.body;
  if(!name) return res.status(400).json({ error: 'name required' });
  try{
    db.prepare('UPDATE brands SET name = ? WHERE id = ?').run(name, id);
    res.json(getBrandWithModels(id));
  }catch(e){ res.status(400).json({ error: e.message }); }
});

// DELETE /api/brands/:id
app.delete('/api/brands/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM brands WHERE id = ?').run(id);
  res.status(204).end();
});

// POST model
app.post('/api/brands/:brandId/models', (req, res) => {
  const brandId = Number(req.params.brandId);
  const { name } = req.body;
  if(!name) return res.status(400).json({ error: 'name required' });
  try{
    const info = db.prepare('INSERT INTO models (brand_id, name) VALUES (?, ?)').run(brandId, name);
    res.status(201).json({ id: info.lastInsertRowid, name, years: [] });
  }catch(e){ res.status(400).json({ error: e.message }); }
});

// PUT model
app.put('/api/brands/:brandId/models/:modelId', (req, res) => {
  const modelId = Number(req.params.modelId);
  const { name } = req.body;
  if(!name) return res.status(400).json({ error: 'name required' });
  db.prepare('UPDATE models SET name = ? WHERE id = ?').run(name, modelId);
  res.json({ id: modelId, name });
});

// DELETE model
app.delete('/api/brands/:brandId/models/:modelId', (req, res) => {
  const modelId = Number(req.params.modelId);
  db.prepare('DELETE FROM models WHERE id = ?').run(modelId);
  res.status(204).end();
});

// POST year
app.post('/api/brands/:brandId/models/:modelId/years', (req, res) => {
  const modelId = Number(req.params.modelId);
  const { year } = req.body;
  if(!year || Number.isNaN(Number(year))) return res.status(400).json({ error: 'year required' });
  try{
    db.prepare('INSERT INTO model_years (model_id, year) VALUES (?, ?)').run(modelId, Number(year));
    const years = db.prepare('SELECT year FROM model_years WHERE model_id = ? ORDER BY year').all(modelId).map(r=>r.year);
    res.status(201).json({ modelId, years });
  }catch(e){ res.status(400).json({ error: e.message }); }
});

// DELETE year
app.delete('/api/brands/:brandId/models/:modelId/years/:year', (req, res) => {
  const modelId = Number(req.params.modelId);
  const year = Number(req.params.year);
  db.prepare('DELETE FROM model_years WHERE model_id = ? AND year = ?').run(modelId, year);
  res.status(204).end();
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('API listening on', PORT));
