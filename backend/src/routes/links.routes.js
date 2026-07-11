const express = require("express");
const {
  createLink,
  listLinks,
  getStats,
  getLink,
  updateLink,
  toggleLink,
  deleteLink,
  getLinkAnalytics,
} = require("../controllers/links.controller");
const { validateCreateLink, validateUpdateLink } = require("../middleware/validate");

const router = express.Router();

router.post("/", validateCreateLink, createLink);
router.get("/", listLinks);
router.get("/stats", getStats);
router.get("/:id", getLink);
router.put("/:id", validateUpdateLink, updateLink);
router.patch("/:id/toggle", toggleLink);
router.delete("/:id", deleteLink);
router.get("/:id/analytics", getLinkAnalytics);

module.exports = router;
