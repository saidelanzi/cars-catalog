import React, { useEffect, useState } from 'react'

export default function App(){
  const [brands, setBrands] = useState([])

  function load(){
    fetch('/api/brands').then(r=>r.json()).then(setBrands).catch(()=>setBrands([]))
  }

  useEffect(()=>{ load() }, [])

  async function addBrand(){
    const name = prompt('Nombre de la marca')
    if(!name) return
    await fetch('/api/brands',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})})
    load()
  }

  async function addModel(brandId){
    const name = prompt('Nombre del modelo')
    if(!name) return
    await fetch(`/api/brands/${brandId}/models`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})})
    load()
  }

  async function addYear(brandId, modelId){
    const year = prompt('Año (ej. 2022)')
    if(!year) return
    await fetch(`/api/brands/${brandId}/models/${modelId}/years`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year: Number(year)})})
    load()
  }

  return (
    <div style={{padding:20}}>
      <h1>Cars Catalog (API Frontend)</h1>
      <button onClick={addBrand}>Añadir marca</button>
      <div style={{marginTop:20}}>
        {brands.map(b=> (
          <div key={b.id} style={{border:'1px solid #ddd',padding:12,marginBottom:8}}>
            <strong>{b.name}</strong>
            <button style={{marginLeft:8}} onClick={()=>addModel(b.id)}>Añadir modelo</button>
            <div style={{marginTop:8}}>
              {b.models.map(m=> (
                <div key={m.id} style={{padding:6}}>
                  <div><strong>{m.name}</strong> <button onClick={()=>addYear(b.id,m.id)}>Añadir año</button></div>
                  <div style={{marginTop:6}}>{m.years.map(y=> <span key={y} style={{display:'inline-block',padding:'4px 8px',border:'1px solid #eee',marginRight:6}}>{y}</span>)}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
