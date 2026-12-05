const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");

const userController = require("../controllers/userController");

router.get("/", userController.getAll);
router.get("/:id", userController.getByID);
router.post("/", userController.add);
router.post("/signin", userController.signIn);
router.put("/:id", requireAuth, userController.update);
router.delete("/:id", requireAuth, userController.remove);

module.exports = router;
