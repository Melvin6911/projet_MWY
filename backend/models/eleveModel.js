const db = require("../config/db").promise();

function trouverTous() {
  return db.query("SELECT id, nom, prenom FROM eleves ORDER BY id DESC");
}

function trouverParId(id) {
  return db.query("SELECT id, nom, prenom FROM eleves WHERE id = ?", [id]);
}

function creer(nom, prenom) {
  return db.query("INSERT INTO eleves (nom, prenom) VALUES (?, ?)", [nom, prenom]);
}

function modifier(id, nom, prenom) {
  return db.query("UPDATE eleves SET nom = ?, prenom = ? WHERE id = ?", [nom, prenom, id]);
}

function supprimer(id) {
  return db.query("DELETE FROM eleves WHERE id = ?", [id]);
}

module.exports = { trouverTous, trouverParId, creer, modifier, supprimer };