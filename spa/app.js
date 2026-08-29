// app.js - almacenamiento en localStorage
const STORAGE_KEY = 'cars-db-v1';

let db = { brands: [] };

// utilidades
const uid = () => Math.random().toString(36).slice(2, 9);

// persistencia
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }
function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { db = JSON.parse(raw); } catch(e) { console.error('JSON parse error', e); }
  } else {
    // datos de ejemplo
    db = {
      brands: [
        { id: uid(), name: 'Toyota', models: [
          { id: uid(), name: 'Corolla', years: [2018,2019,2020] },
          { id: uid(), name: 'RAV4', years: [2017,2018] }
        ]},
        { id: uid(), name: 'Ford', models: [
          { id: uid(), name: 'Focus', years: [2015,2016] }
        ]}
      ]
    };
    save();
  }
}
load();

// DOM refs
const brandForm = document.getElementById('brand-form');
const modelForm = document.getElementById('model-form');
const yearForm = document.getElementById('year-form');

const brandNameInput = document.getElementById('brand-name');
const modelBrandSelect = document.getElementById('model-brand-select');
const modelNameInput = document.getElementById('model-name');

const yearBrandSelect = document.getElementById('year-brand-select');
const yearModelSelect = document.getElementById('year-model-select');
const yearValueInput = document.getElementById('year-value');

const brandsList = document.getElementById('brands-list');

const exportBtn = document.getElementById('export-btn');
const importFile = document.getElementById('import-file');
const clearBtn = document.getElementById('clear-btn');

// render
function renderSelects() {
  const makeOptions = db.brands.map(b => `<option value="${b.id}">${escapeHTML(b.name)}</option>`).join('');
  modelBrandSelect.innerHTML = '<option value="">-- selecciona marca --</option>' + makeOptions;
  yearBrandSelect.innerHTML = '<option value="">-- selecciona marca --</option>' + makeOptions;
  // actualizar modelos para el select de años
  updateModelsForYearSelect();
}

function updateModelsForYearSelect(){
  const brandId = yearBrandSelect.value;
  const brand = db.brands.find(b => b.id === brandId);
  if (!brand) {
    yearModelSelect.innerHTML = '<option value="">-- selecciona modelo --</option>';
    return;
  }
  yearModelSelect.innerHTML = '<option value="">-- selecciona modelo --</option>' +
    brand.models.map(m => `<option value="${m.id}">${escapeHTML(m.name)}</option>`).join('');
}

function renderList(){
  if (db.brands.length === 0) {
    brandsList.innerHTML = '<div class="empty">No hay marcas todavía.</div>';
    return;
  }
  brandsList.innerHTML = db.brands.map(b => renderBrand(b)).join('');
}

function renderBrand(b){
  const modelsHtml = b.models.length === 0 ? '<div class="model">Sin modelos</div>' :
    b.models.map(m => renderModel(b.id, m)).join('');
  return `<div class="brand card" data-id="${b.id}">
    <strong>${escapeHTML(b.name)}</strong>
    <div class="inline-actions">
      <button class="small-btn" onclick="editBrand('${b.id}')">Editar</button>
      <button class="small-btn danger" onclick="deleteBrand('${b.id}')">Borrar</button>
    </div>
    <div class="models">${modelsHtml}</div>
  </div>`;
}

function renderModel(brandId, m){
  const yearsHtml = m.years.length === 0 ? '<div class="year empty">Sin años</div>' :
    m.years.map(y => `<span class="year">${y} <button class="small-btn" onclick="removeYear('${brandId}','${m.id}',${y})">x</button></span>`).join('');
  return `<div class="model">
    <strong>${escapeHTML(m.name)}</strong>
    <div class="inline-actions">
      <button class="small-btn" onclick="editModel('${brandId}','${m.id}')">Editar</button>
      <button class="small-btn danger" onclick="deleteModel('${brandId}','${m.id}')">Borrar</button>
    </div>
    <div class="years">${yearsHtml}</div>
  </div>`;
}

// seguridad mínima para evitar inyecciones en innerHTML
function escapeHTML(s){ return String(s).replace(/[&<>\