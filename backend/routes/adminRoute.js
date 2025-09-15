const express = require("express");
const router = express.Router();
const admin = require("../controllers/adminController");

router.post("/admin/schedule_meetings/:complaint_id/:admin_id",admin.schedule_meeting);
router.post("/admin/get_schedule_meetings/:complaint_id/:admin_id",admin.get_schedule_meetings); // admin id
router.post("/admin/get_complaints",admin.get_complaints);
router.post("/admin/get_complaints_summary",admin.get_complaints_summary);

module.exports = router