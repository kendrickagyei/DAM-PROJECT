import express from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const app = express();
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(projectDir, 'dist');

app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
