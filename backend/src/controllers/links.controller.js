const Link = require("../models/Link");
const Click = require("../models/Click");
const { generateUniqueShortCode } = require("../utils/shortCode");

const BASE_URL = () => process.env.BASE_URL || "http://localhost:5000";

function toPublicLink(link) {
  return {
    id: link._id,
    title: link.title,
    originalUrl: link.originalUrl,
    shortCode: link.shortCode,
    shortUrl: `${BASE_URL()}/${link.shortCode}`,
    isCustomAlias: link.isCustomAlias,
    isActive: link.isActive,
    isExpired: link.isExpired ? link.isExpired() : false,
    expiresAt: link.expiresAt,
    clicks: link.clicks,
    createdAt: link.createdAt,
    updatedAt: link.updatedAt,
  };
}

// POST /api/links
async function createLink(req, res, next) {
  try {
    const { title = "", originalUrl, customAlias, expiresAt } = req.body;

    let shortCode;
    let isCustomAlias = false;

    if (customAlias) {
      const existing = await Link.findOne({ shortCode: customAlias, isDeleted: false });
      if (existing) {
        return res.status(409).json({ error: "That custom alias is already taken" });
      }
      shortCode = customAlias;
      isCustomAlias = true;
    } else {
      shortCode = await generateUniqueShortCode();
    }

    const link = await Link.create({
      title: title.trim(),
      originalUrl,
      shortCode,
      isCustomAlias,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });

    return res.status(201).json(toPublicLink(link));
  } catch (err) {
    return next(err);
  }
}

// GET /api/links?search=&status=&page=&limit=
async function listLinks(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const { search, status } = req.query;

    const query = { isDeleted: false };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { originalUrl: { $regex: search, $options: "i" } },
        { shortCode: { $regex: search, $options: "i" } },
      ];
    }

    if (status === "active") {
      query.isActive = true;
      query.$and = [{ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] }];
    } else if (status === "disabled") {
      query.isActive = false;
    } else if (status === "expired") {
      query.expiresAt = { $ne: null, $lte: new Date() };
    }

    const [links, total] = await Promise.all([
      Link.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Link.countDocuments(query),
    ]);

    return res.json({
      data: links.map(toPublicLink),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/links/stats — summary counts for the dashboard header
async function getStats(req, res, next) {
  try {
    const now = new Date();
    const baseQuery = { isDeleted: false };

    const [total, active, expired, clicksAgg] = await Promise.all([
      Link.countDocuments(baseQuery),
      Link.countDocuments({
        ...baseQuery,
        isActive: true,
        $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
      }),
      Link.countDocuments({ ...baseQuery, expiresAt: { $ne: null, $lte: now } }),
      Link.aggregate([
        { $match: baseQuery },
        { $group: { _id: null, totalClicks: { $sum: "$clicks" } } },
      ]),
    ]);

    return res.json({
      totalLinks: total,
      activeLinks: active,
      expiredLinks: expired,
      totalClicks: clicksAgg[0]?.totalClicks || 0,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/links/:id
async function getLink(req, res, next) {
  try {
    const link = await Link.findOne({ _id: req.params.id, isDeleted: false });
    if (!link) return res.status(404).json({ error: "Link not found" });
    return res.json(toPublicLink(link));
  } catch (err) {
    return next(err);
  }
}

// PUT /api/links/:id
async function updateLink(req, res, next) {
  try {
    const link = await Link.findOne({ _id: req.params.id, isDeleted: false });
    if (!link) return res.status(404).json({ error: "Link not found" });

    const { title, originalUrl, expiresAt, isActive } = req.body;

    if (title !== undefined) link.title = title.trim();
    if (originalUrl !== undefined) link.originalUrl = originalUrl;
    if (isActive !== undefined) link.isActive = isActive;
    if (expiresAt !== undefined) link.expiresAt = expiresAt ? new Date(expiresAt) : null;

    await link.save();
    return res.json(toPublicLink(link));
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/links/:id/toggle — enable/disable
async function toggleLink(req, res, next) {
  try {
    const link = await Link.findOne({ _id: req.params.id, isDeleted: false });
    if (!link) return res.status(404).json({ error: "Link not found" });

    link.isActive = !link.isActive;
    await link.save();
    return res.json(toPublicLink(link));
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/links/:id — soft delete only
async function deleteLink(req, res, next) {
  try {
    const link = await Link.findOne({ _id: req.params.id, isDeleted: false });
    if (!link) return res.status(404).json({ error: "Link not found" });

    link.isDeleted = true;
    link.isActive = false;
    await link.save();
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

// GET /api/links/:id/analytics
async function getLinkAnalytics(req, res, next) {
  try {
    const link = await Link.findOne({ _id: req.params.id, isDeleted: false });
    if (!link) return res.status(404).json({ error: "Link not found" });

    const [dailyClicks, topReferrers, browsers, devices, countries] = await Promise.all([
      Click.aggregate([
        { $match: { link: link._id } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Click.aggregate([
        { $match: { link: link._id } },
        { $group: { _id: "$referrer", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Click.aggregate([
        { $match: { link: link._id } },
        { $group: { _id: "$browser", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Click.aggregate([
        { $match: { link: link._id } },
        { $group: { _id: "$device", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Click.aggregate([
        { $match: { link: link._id } },
        { $group: { _id: "$country", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.json({
      link: toPublicLink(link),
      totalClicks: link.clicks,
      dailyClicks: dailyClicks.map((d) => ({ date: d._id, count: d.count })),
      topReferrers: topReferrers.map((r) => ({ referrer: r._id, count: r.count })),
      browsers: browsers.map((b) => ({ browser: b._id, count: b.count })),
      devices: devices.map((d) => ({ device: d._id, count: d.count })),
      countries: countries.map((c) => ({ country: c._id, count: c.count })),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createLink,
  listLinks,
  getStats,
  getLink,
  updateLink,
  toggleLink,
  deleteLink,
  getLinkAnalytics,
  toPublicLink,
};
