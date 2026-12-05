const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");

const projectController = require("../controllers/projectController");

router.get("/", projectController.getAll);
router.get("/:id", projectController.getByID);
router.post("/", requireAuth, projectController.add);
router.put("/:id", requireAuth, projectController.update);
router.delete("/:id", requireAuth, projectController.remove);

module.exports = router;
