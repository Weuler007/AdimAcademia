const express = require("express");
const pool = require("../config/database");

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const [plans] = await pool.execute(
      `SELECT id, name, price, duration_days, description, status
       FROM plans
       WHERE status = 'active'
       ORDER BY price`
    );

    res.json(plans);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
