import express from 'express';
import cors from 'cors';
import multer from 'multer';
import Papa from 'papaparse';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Multer memory storage (no disk)
const upload = multer({ storage: multer.memoryStorage() });

// POST /api/upload - accepts CSV file, parses it, returns JSON
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const csvString = req.file.buffer.toString('utf-8');

    const parsed = Papa.parse(csvString, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    });

    res.json({ data: parsed.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
