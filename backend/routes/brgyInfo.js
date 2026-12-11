import express from "express";
import db from "../database/db.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get Barangay Info
router.get("/", (req, res) => {
  const sql = `SELECT * FROM brgy_info LIMIT 1`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results.length > 0 ? results[0] : null);
  });
});

// Update Barangay Info
router.put("/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const { mission, vision, about, color_scheme } = req.body;

  db.query(
    `UPDATE brgy_info
     SET mission = ?, vision = ?, about = ?, color_scheme = ?
     WHERE info_id = ?`,
    [mission, vision, about, color_scheme, id],
    (updateError, result) => {
      if (updateError) {
        return res.status(500).json({ error: updateError.message });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Barangay info not found" });
      }
      res.json({ message: "Barangay info updated successfully" });
    },
  );
});

export default router;
