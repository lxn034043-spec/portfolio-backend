const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");

const referenceController = require("../controllers/referenceController");

router.get("/", referenceController.getAll);
router.get("/:id", referenceController.getByID);
router.post("/", requireAuth, referenceController.add);
router.put("/:id", requireAuth, referenceController.update);
router.delete("/:id", requireAuth, referenceController.remove);

module.exports = router;
