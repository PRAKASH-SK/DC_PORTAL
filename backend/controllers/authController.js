const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const createError = require("http-errors");
const cookieParser = require("cookie-parser");

exports.login = (req, res, next) => {
    try{
        const {emailId, password} = req.body;
        if(!emailId.trim() || !password.trim()) {
         return next(createError.BadRequest("EmailId or Password is missing!"));
        }
        const sql = `select * from users where emailId = ? and password = ?`;           
        const values = [emailId, password];
        db.query(sql,values,(error,result) => {
            if(error) {
                return next(error)
            }
            if(result.length === 0){
               return next(createError.Unauthorized("Invalid emailId or password"));

            }
            const user = result[0];
            const token = jwt.sign({id: user.id},process.env.JWT_SECRET,{expiresIn: "1h"});
            res.cookie("token", token); 

            const responseData = {
                message: "login successful",
                token: token,
                user_id: user.user_id,
                user_name: user.name,
                email_id: user.emailId,
                role_id: user.role_id,
            };
            if (user.role_id === 1) {
                responseData.year = user.year; // assuming column name is year_of_study
            }
            res.json(responseData);
        })
    
    }
    catch(error){
        return res.send(error);
    }
    
}

exports.logout = (req,res,next) => {
    try{
      res.clearCookie('token',{httpOnly: true, secure: true, sameSite: 'Strict'})
      res.send('User logged out successfully!');
    }
    catch(error)
    {
      next(error);
    }
}