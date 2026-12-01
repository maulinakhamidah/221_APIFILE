const express = require('express');
const connectDatabase = require('./config/db');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

app.use('/api', require('./routes/api'));

// Error handler agar error upload (multer) / JSON selalu mengembalikan JSON yang jelas
app.use((err, req, res, next) => {
  if (err) {
    return res.status(err.status || 400).json({
      message: err.message || 'Terjadi kesalahan pada request.'
    });
  }
  next();
});

async function startServer() {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
