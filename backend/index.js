const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'registrations.json');

app.use(cors());
app.use(bodyParser.json());

// Initialize registrations.json if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

app.post('/api/register', (req, res) => {
  const { name, phone, email, ticketType } = req.body;

  if (!name || !phone || !email || !ticketType) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const registrations = JSON.parse(fs.readFileSync(DATA_FILE));
  const newRegistration = {
    id: Date.now(),
    name,
    phone,
    email,
    ticketType,
    date: new Date().toISOString(),
  };

  registrations.push(newRegistration);
  fs.writeFileSync(DATA_FILE, JSON.stringify(registrations, null, 2));

  res.status(201).json({ message: 'Registration successful', registration: newRegistration });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
