Instrucciones para la variante Postgres

1) Variables:
   - DATABASE_URL (ej. postgres://user:pass@host:5432/dbname)

2) Instalar dependencias:
   cd api/backend
   npm install

3) Aplicar migraciones:
   DATABASE_URL=postgres://... npm run migrate

4) Ejecutar:
   DATABASE_URL=postgres://... npm run dev
   o en producción: set DATABASE_URL en el host y npm run start

Notas:
- Railway/Heroku proveen DATABASE_URL automáticamente al conectar un servicio Postgres.
- Ejecuta la migración una vez tras desplegar (Railway permite ejecutar comandos run).
