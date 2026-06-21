/*
 * resume.routes.js
 * ----------------
 * Defines resume CRUD routes.  All routes require authentication.
 *
 * GET    /           →  resume.controller.list
 * POST   /           →  resume.controller.create
 * GET    /:id        →  resume.controller.getById
 * PUT    /:id        →  resume.controller.update
 * DELETE /:id        →  resume.controller.remove
 */

const { Router } = require("express");
const authenticate = require("../middleware/auth.middleware");
const {
  list,
  create,
  getById,
  update,
  remove,
} = require("../controllers/resume.controller");

const router = Router();

router.use(authenticate);

router.get("/", list);
router.post("/", create);
router.get("/:id", getById);
router.put("/:id", update);
router.delete("/:id", remove);

module.exports = router;
