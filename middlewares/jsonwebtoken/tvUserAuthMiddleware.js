const jwt = require("jsonwebtoken");
const { JWT_TV_USER_SECRET} = require("../../config/jwtTokenKey");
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
    const decoded = jwt.verify(token, JWT_TV_USER_SECRET);
    const user_data = await db.sequelize.query(
      `SELECT tu.id,tu.organization_id,tu.username,tu.password FROM tv_users As tu where username = :username`,
      {  replacements: { username: decoded.username } , type: QueryTypes.SELECT }
    );
    req.box_user = user_data[0];
  } catch (err) {
    return res.status(401).send(Response.sendResponse(false, null, 'Invalid Token',401));
  }

  return next();
};

module.exports = verifyToken;
