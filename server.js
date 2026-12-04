/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Main Express server entry point for TabbyTrack.
*/

const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth-routes');
const subRoutes = require('./routes/sub-routes');

let app = express();
let PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api', subRoutes);

app.listen(PORT, () => {
  console.log(`TabbyTrack server running on port ${PORT}`);
});