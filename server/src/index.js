const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');


const schemeRoutes = require('./routes/schemes');
const geminiRoutes = require('./routes/gemini');
const mapsRoutes = require('./routes/maps');
const reportRoutes = require('./routes/report');
const hospitalsRoutes = require('./routes/hospitals');


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const PORT = process.env.PORT || 9000;
const MONGODB_URI = 'mongodb+srv://samsbjit_db_user:xeq74jtpPXG83gVd@cluster0.hapb7pp.mongodb.net/?appName=Cluster0';

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/schemes', schemeRoutes);
app.use('/api/gemini', geminiRoutes);
app.use('/api/maps', mapsRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/hospitals', hospitalsRoutes);


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
