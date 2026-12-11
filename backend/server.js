const express = require("express");
const cors = require("cors");
const eleveRoutes = require("./routes/eleveRoutes.js");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Le serveur fonctionne !");
});

app.use("/eleves", eleveRoutes);

app.listen(3000, () => {
  console.log("Serveur démarré sur http://localhost:5173");
});