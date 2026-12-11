const Eleve = require("../models/eleveModel.js");

function idValide(valeur) {
  const id = Number(valeur);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function champsValides(nom, prenom) {
  return typeof nom === "string" && typeof prenom === "string" &&
    nom.trim().length > 0 && prenom.trim().length > 0 &&
    nom.trim().length <= 100 && prenom.trim().length <= 100;
}

async function lister(req, res) {
  try {
    const [lignes] = await Eleve.trouverTous();
    res.json(lignes);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ erreur: "Erreur MySQL" });
  }
}

async function consulter(req, res) {
  const id = idValide(req.params.id);
  if (!id) return res.status(400).json({ erreur: "ID invalide" });
  try {
    const [lignes] = await Eleve.trouverParId(id);
    if (!lignes.length)
      return res.status(404).json({ erreur: "Élève introuvable" });
    res.json(lignes[0]);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ erreur: "Erreur MySQL" });
  }
}

async function ajouter(req, res) {
  const { nom, prenom } = req.body || {};
  if (!champsValides(nom, prenom))
    return res.status(400).json({ erreur: "Nom/prénom invalides (1 à 100 caractères)" });
  try {
    const nomNettoye = nom.trim();
    const prenomNettoye = prenom.trim();
    const [resultat] = await Eleve.creer(nomNettoye, prenomNettoye);
    res.status(201).json({
      id: resultat.insertId, nom: nomNettoye, prenom: prenomNettoye
    });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ erreur: "Erreur MySQL" });
  }
}

async function mettreAJour(req, res) {
  const id = idValide(req.params.id);
  const { nom, prenom } = req.body || {};
  if (!id || !champsValides(nom, prenom))
    return res.status(400).json({ erreur: "Données invalides" });
  try {
    const nomNettoye = nom.trim();
    const prenomNettoye = prenom.trim();
    const [resultat] = await Eleve.modifier(id, nomNettoye, prenomNettoye);
    if (resultat.affectedRows === 0)
      return res.status(404).json({ erreur: "Élève introuvable" });
    res.json({ id, nom: nomNettoye, prenom: prenomNettoye });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ erreur: "Erreur MySQL" });
  }
}

async function retirer(req, res) {
  const id = idValide(req.params.id);
  if (!id) return res.status(400).json({ erreur: "ID invalide" });
  try {
    const [resultat] = await Eleve.supprimer(id);
    if (resultat.affectedRows === 0)
      return res.status(404).json({ erreur: "Élève introuvable" });
    res.json({ message: "Élève supprimé", id });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ erreur: "Erreur MySQL" });
  }
}

module.exports = { lister, consulter, ajouter, mettreAJour, retirer };