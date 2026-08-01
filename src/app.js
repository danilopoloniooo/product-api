const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middlewares/errorHandler');
const AppError = require('./utils/AppError');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/users', userRoutes);

// Qualquer rota não mapeada cai aqui
app.use((req, res, next) => {
  next(new AppError(`Rota ${req.originalUrl} não encontrada.`, 404));
});

// Middleware de erro SEMPRE por último
app.use(errorHandler);

module.exports = app;
