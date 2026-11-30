

const express = require("express");

const router = express.Router();
const { protect } = require("../middleware/authmiddleware");
router.use(protect);

const {
    getLeads,
    getLeadById,
    createLead,
    updateLead,
    addFollowUpNote,
    deleteLead
} = require("../controllers/leadController");

// GET all leads
router.get("/", getLeads);


// POST create a new lead
router.post("/", createLead);

// add followup notes

router.post("/:id/notes", addFollowUpNote);

// GET one lead by ID
router.get("/:id", getLeadById);


// PUT update a lead
router.put("/:id", updateLead);

// DELETE a lead
router.delete("/:id", deleteLead);

module.exports = router;
