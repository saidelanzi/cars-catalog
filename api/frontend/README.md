# API + Frontend

Cómo ejecutar localmente:

1. Backend

   cd api/backend
   npm install
   npm run migrate
   npm run dev

2. Frontend

   cd api/frontend
   npm install
   npm run dev

El frontend de Vite hace proxy a /api hacia http://localhost:4000 para desarrollo.
