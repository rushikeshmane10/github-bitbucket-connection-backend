const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../../config/jwtTokenKey");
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
    const decoded = jwt.verify(token, JWT_SECRET);
    const user_data = await db.sequelize.query(
      `SELECT ou.id,ou.contact_person,ou.phone,ou.role_id,ou.email_id,ou.is_active,rl.role_name FROM organization_users ou INNER JOIN roles as rl ON ou.role_id = rl.id where email_id = :decodeEmail`,
      { replacements : {decodeEmail :  decoded.email_id} ,type: QueryTypes.SELECT }
    );
    
    if (!user_data[0]) {
      return res.status(400).send(Response.sendResponse(false, null, "Account not found, please register", 400));
    }

    if(user_data[0].is_active == 0){
      return res.status(403).send(Response.sendResponse(false, null, "Kindly Contact Support", 403));
    }

    req.user = user_data[0];
  } catch (err) {
    return res.status(401).send(Response.sendResponse(false, null, 'Invalid Token',401));
  }

  return next();
};

module.exports = verifyToken;
