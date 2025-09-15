const db = require("../config/db");
const createError = require("http-errors");
const { meeting_id } = require("../utils/id_generation");

exports.schedule_meeting = async(req,res,next) => {
    try{
      const{complaint_id, admin_id} = req.params;
      const{venue, info, date_time} = req.body; // admin_id
      const meet_id = await meeting_id();
      console.log(meet_id);
      if(!complaint_id?.trim() || !admin_id?.trim() || !venue?.trim() || !info?.trim() || !date_time?.trim() || !meet_id?.trim()) 
      {
        return next(createError.BadRequest("Request body is missing"));
      }
      let sql = "insert into meetings(meeting_id, complaint_id, admin_id, venue, date_time, info) values (?, ?, ?, ?, ?, ?)";
      const values = [meet_id, complaint_id, admin_id, venue, date_time, info];
      db.query(sql,values,(err,result) => {
        if(err)return next(err);
        if(result.affectedRows == 0)return next(createError[400]);
        return res.send("meeting scheduled!");
      })
    }
    catch(error){
        next(error);
    }
}

//get meeting details

exports.get_schedule_meetings = (req, res, next) => {
  try {
    let sql = "SELECT * FROM meetings ORDER BY date_time DESC";
    db.query(sql, (err, result) => {
      if (err) return next(err);
      if (result.length === 0) {
        return res.json({ success: true, message: "No meetings found", data: [] });
      }
      return res.json({ success: true, data: result });
    });
  } catch (error) {
    next(error);
  }
};

//get total number of complaints,pending complaints and resolved compalaints

exports.get_complaints_summary = (req, res, next) => {
  try {
    const sql = `
      SELECT 
        COUNT(*) AS total_complaints,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_complaints,
        SUM(CASE WHEN status IN ('accepted', 'rejected') THEN 1 ELSE 0 END) AS resolved_complaints
      FROM faculty_logger;
    `;

    db.query(sql, (err, result) => {
      if (err) return next(err);

      if (!result || result.length === 0) {
        return res.json({
          success: true,
          message: "No complaints found",
          data: { total: 0, pending: 0, resolved: 0 }
        });
      }

      const summary = {
        total: result[0].total_complaints,
        pending: result[0].pending_complaints,
        resolved: result[0].resolved_complaints
      };

      return res.json({ success: true, data: summary });
    });
  } catch (error) {
    next(error);
  }
};

//show complients to the admin

exports.get_complaints = (req, res, next) => {
  try {
    const sql = `
      SELECT student_name, student_id, venue, complaint, faculty_name
      FROM faculty_logger
      ORDER BY date_time DESC
    `;

    db.query(sql, (err, result) => {
      if (err) return next(err);

      if (!result || result.length === 0) {
        return res.json({
          success: true,
          message: "No complaints found",
          data: []
        });
      }

      return res.json({ success: true, data: result });
      
    });
  } catch (error) {
    next(error);
  }
};
