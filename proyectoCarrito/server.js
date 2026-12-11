// PISTA: Importamos Express (servidor), readFile (leer archivos) y path (rutas de carpetas)
import express from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// IDEA: Hacer pública la carpeta 'frontend' para que el navegador vea el HTML, CSS y JS
// PISTA: app.use(express.static(...))
app.use(express.static(path.join(__dirname, 'frontend')));

// IDEA: Cuando el frontend pida '/api/cursos', leemos cards.json y se lo enviamos
// PISTA: app.get('/api/cursos', async (req, res) => { readFile -> res.json(JSON.parse(...)) })
app.get('/api/cursos', async (req, res) => {
  try {
    const rutaJson = path.join(__dirname, 'backend', 'data', 'cards.json');
    const contenido = await readFile(rutaJson, 'utf-8');
    res.json(JSON.parse(contenido));
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al leer cards.json' });
  }
});

// IDEA: Encender el servidor en el puerto 3000
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});