import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import countryRoutes from './routes/country.js';
import adminRoutes from './routes/admin.js';
import meetingRoutes from './routes/meetings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.nodeEnv === 'production'
    }
  })
);

app.use(express.static(path.join(__dirname, '../public')));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/country', countryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/meetings', meetingRoutes);

app.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
