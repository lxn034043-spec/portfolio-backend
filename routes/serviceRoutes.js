const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");

const serviceController = require("../controllers/serviceController");

router.get("/", serviceController.getAll);
router.get("/:id", serviceController.getByID);
router.post("/", requireAuth, serviceController.add);
router.put("/:id", requireAuth, serviceController.update);
router.delete("/:id", requireAuth, serviceController.remove);

module.exports = router;
