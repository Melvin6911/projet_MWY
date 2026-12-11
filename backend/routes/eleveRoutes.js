const express = require("express");
const router = express.Router();
const controller = require("../controllers/eleveController.js");

router.get("/", controller.lister);
router.get("/:id", controller.consulter);
router.post("/", controller.ajouter);
router.put("/:id", controller.mettreAJour);
router.delete("/:id", controller.retirer);

module.exports = router;