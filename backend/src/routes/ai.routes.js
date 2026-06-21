const { Router } = require("express");
const authenticate = require("../middleware/auth.middleware");
const { generateDescription } = require("../controllers/ai.controller");

const router = Router();

router.use(authenticate);

router.post("/generate", generateDescription);

module.exports = router;
