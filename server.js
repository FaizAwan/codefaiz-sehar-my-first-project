// Terbiyah Academy - Node.js + Express server
// Serves the static website files.

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname)));

app.listen(PORT, () => {
  console.log(`Terbiyah Academy running at http://localhost:${PORT}`);
});