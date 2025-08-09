// config/jwtTokenKey.js
require('dotenv').config();
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_TV_USER_SECRET = process.env.JWT_TV_USER_SECRET;
const JWT_OTP_SECRET = process.env.JWT_OTP_SECRET;
const JWT_TAG_OP_USER_SECRET = process.env.JWT_TAG_OP_USER_SECRET;
 
module.exports = {JWT_SECRET , JWT_TV_USER_SECRET , JWT_OTP_SECRET , JWT_TAG_OP_USER_SECRET} 