import { useEffect, useState } from "react";
import {
  Container, Typography, Paper, Stack, TextField, Button,
  Table, TableHead, TableBody, TableRow, TableCell,
  Alert, Dialog, DialogTitle, DialogContent, DialogActions
} from "@mui/material";
import { Add, Edit, Delete, Cancel } from "@mui/icons-material";

const API = "http://localhost:3000/eleves";

function App() {
  const [eleves, setEleves] = useState([]);
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [recherche, setRecherche] = useState("");
  const [idModification, setIdModification] = useState(null);
  const [idSuppression, setIdSuppression] = useState(null);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  async function chargerEleves() {
    try {
      const reponse = await fetch(API);
      if (!reponse.ok) throw new Error("Erreur de chargement");
      setEleves(await reponse.json());
      setErreur("");
    } catch (e) {
      setErreur(e.message);
    }
  }

  useEffect(() => { chargerEleves(); }, []);

  function viderFormulaire() {
    setNom("");
    setPrenom("");
    setIdModification(null);
  }

  function commencerModification(eleve) {
    setIdModification(eleve.id);
    setNom(eleve.nom);
    setPrenom(eleve.prenom);
    setMessage("");
  }

  async function enregistrer(e) {
    e.preventDefault();
    setErreur("");
    setMessage("");
    if (!nom.trim() || !prenom.trim()) {
      setErreur("Remplissez le nom et le prénom.");
      return;
    }
    const modification = idModification !== null;
    setChargement(true);
    try {
      const reponse = await fetch(
        modification ? `${API}/${idModification}` : API, {
          method: modification ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nom, prenom })
        }
      );
      if (!reponse.ok) throw new Error("Enregistrement impossible");
      await chargerEleves();
      viderFormulaire();
      setMessage(modification ? "Élève modifié." : "Élève ajouté.");
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }

  async function confirmerSuppression() {
    if (idSuppression === null) return;
    setChargement(true);
    setErreur("");
    setMessage("");
    try {
      const reponse = await fetch(`${API}/${idSuppression}`, { method: "DELETE" });
      if (!reponse.ok) throw new Error("Suppression impossible");
      await chargerEleves();
      if (idModification === idSuppression) viderFormulaire();
      setMessage("Élève supprimé.");
      setIdSuppression(null);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }

  const elevesFiltres = eleves.filter((eleve) =>
    `${eleve.nom} ${eleve.prenom}`.toLowerCase()
      .includes(recherche.toLowerCase())
  );

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 5 }}>
      <Typography variant="h4" gutterBottom>
        Gestion des élèves
      </Typography>

      {erreur && <Alert severity="error" sx={{ mb: 2 }}>{erreur}</Alert>}
      {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {idModification === null ? "Ajouter un élève" : "Modifier un élève"}
        </Typography>
        <Stack component="form" onSubmit={enregistrer} spacing={2}>
          <TextField label="Nom" value={nom} required
            inputProps={{ maxLength: 100 }}
            onChange={(e) => setNom(e.target.value)} />
          <TextField label="Prénom" value={prenom} required
            inputProps={{ maxLength: 100 }}
            onChange={(e) => setPrenom(e.target.value)} />
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained"
              startIcon={idModification === null ? <Add /> : <Edit />}
              disabled={chargement}>
              {idModification === null ? "Ajouter" : "Enregistrer"}
            </Button>
            {idModification !== null && (
              <Button startIcon={<Cancel />} onClick={viderFormulaire}>
                Annuler
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Liste des élèves</Typography>
        <TextField fullWidth label="Rechercher un élève"
          value={recherche} sx={{ mb: 2 }}
          onChange={(e) => setRecherche(e.target.value)} />
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nom</TableCell>
              <TableCell>Prénom</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {elevesFiltres.map((eleve) => (
              <TableRow key={eleve.id}>
                <TableCell>{eleve.id}</TableCell>
                <TableCell>{eleve.nom}</TableCell>
                <TableCell>{eleve.prenom}</TableCell>
                <TableCell>
                  <Button size="small" startIcon={<Edit />}
                    onClick={() => commencerModification(eleve)}>
                    Modifier
                  </Button>
                  <Button size="small" color="error" startIcon={<Delete />}
                    onClick={() => setIdSuppression(eleve.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {elevesFiltres.length === 0 && <p>Aucun élève trouvé.</p>}
      </Paper>

      <Dialog open={idSuppression !== null}
        onClose={() => setIdSuppression(null)}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          Voulez-vous vraiment supprimer cet élève ?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIdSuppression(null)}>
            Annuler
          </Button>
          <Button color="error" variant="contained"
            disabled={chargement} onClick={confirmerSuppression}>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default App;