const express = require("express");
const { redirectToOriginal } = require("../controllers/redirect.controller");

const router = express.Router();

router.get("/:code", redirectToOriginal);

module.exports = router;
