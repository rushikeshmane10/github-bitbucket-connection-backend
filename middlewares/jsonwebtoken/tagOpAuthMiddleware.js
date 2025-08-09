const jwt = require("jsonwebtoken");
const { JWT_TAG_OP_USER_SECRET} = require("../../config/jwtTokenKey");
const Response = require("../../classes/Response");
const { Op, QueryTypes } = require("sequelize");
const db = require("../../config/db.config")

const verifyToken = async (req, res, next) => {
  if (req.headers['authorization'] == undefined) {
    return res.status(401).send(Response.sendResponse(false, null, 'A token is required for authentication', 401));
  }
  const token = req.headers['authorization'].split(' ')[1];
  if (!token) 
    return res.status(401).send(Response.sendResponse(false, null, 'A token is required for authentication',401));
  
  try {
    const decoded = jwt.verify(token, JWT_TAG_OP_USER_SECRET);
    const user_data = await db.sequelize.query(
      `SELECT tou.id,tou.first_name,tou.last_name,tou.phone FROM tag_op_users AS tou where tou.phone = :phone`,
      {  replacements: { phone: decoded.phone } , type: QueryTypes.SELECT }
    );
    
    req.user = user_data[0];
  } catch (err) {
    return res.status(401).send(Response.sendResponse(false, null, 'Invalid Token',401));
  }

  return next();
};

module.exports = verifyToken;
