const express = require('express');
const cors = require('cors');
const session = require('express-session');

const authRoutes = require('./routes/auth-routes');
const empresasRoutes = require('./routes/empresas-routes');
const vagasRoutes = require('./routes/vagas-routes');
const candidatosRoutes = require('./routes/candidatos-routes');
const candidaturasRoutes = require('./routes/candidaturas-routes');

const app = express();

app.use(cors({
  origin: 'http://localhost:5500',
  credentials: true
}));

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'segredo-vagalume-desenvolvimento',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 2
  }
}));

app.use('/auth', authRoutes);
app.use('/empresas', empresasRoutes);
app.use('/vagas', vagasRoutes);
app.use('/candidatos', candidatosRoutes);
app.use('/candidaturas', candidaturasRoutes);

app.listen(3000, () => {
  console.log('API VagaLume rodando em http://localhost:3000');
});
