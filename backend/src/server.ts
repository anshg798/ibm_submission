import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { generateRoute } from './routes/generate';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/generate', generateRoute);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'MCPForge Backend' });
});

app.listen(PORT, () => {
  console.log(`MCPForge backend running on port ${PORT}`);
});
