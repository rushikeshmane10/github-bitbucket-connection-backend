const Response = require("../../classes/Response");
const db = require("../../config/db.config");

const CreateRoleMiddleware = async (req, res, next) => {
  try {
    let user_data = await db.users.findOne({
      include: [{ model: db.roles, attributes: ["id", "role_name"] }],
      where: { id: req.user.id },
    });
    let role = await db.roles.findOne({ where: { id: req.body.role_id } });
    const roleHierarchy = {
      "Tagtalk admin": [
        "Tagtalk admin",
        "Publisher manager",
        "Venue admin",
        "Read only",
      ],
      "Publisher manager": ["Venue admin", "Read only"],
      "Venue admin": ["Read only"],
    };
    if (user_data.role.dataValues.id === 1) {
      next();
    } else if (
      roleHierarchy[user_data.role.dataValues.role_name].includes(
        role.role_name
      )
    ) {
      next();
    } else {
      return res
        .status(403)
        .send(
          Response.sendResponse(
            false,
            null,
            `Access denied. You do not have permission to create ${role.role_name}`,
            403
          )
        );
    }
  } catch (error) {
    console.error("Error in RbacUpdateMiddleware:", error);

    return res
      .status(500)
      .send(Response.sendResponse(false, null, "Internal server error", 500));
  }
};

const RbacCreateMiddleware = async (req, res, next) => {
  try {
    if (req.user.role_id == 1 || req.user.role_id == 2 || req.user.role_id == 3 || req.user.role_id == 4) {
      next();
    }
    else {
      return res.status(403).json({
        success: false,
        message:
          "Access denied. You do not have permission to access this resource.",
      });
    }

  } catch (error) {
    console.error("Error in RbacUpdateMiddleware:", error);

    return res
      .status(500)
      .send(Response.sendResponse(false, null, "Internal server error", 500));
  }
};

const RbacCreateUpdateMiddleware = async (req, res, next) => {
  try {
     if (req.user.role_id === 1 || req.user.role_id === 2) {
      next();
    }else {
      return res.status(403).json({
        success: false,
        message:
          "Access denied. You do not have permission to access this resource.",
      });
    }
  } catch (error) {
    console.error("Error in RbacUpdateMiddleware:", error);
    return res
      .status(500)
      .send(Response.sendResponse(false, null, "Internal server error", 500));
  }
};


const RbacGetAllMiddleware = async (req, res, next) => {
  try {
    if (req.user.role_id == 1 || req.user.role_id == 2 || req.user.role_id == 3 || req.user.role_id == 4 || req.user.role_id == 5) {
      next();
    }
    else {
      return res.status(403).json({
        success: false,
        message:
          "Access denied. You do not have permission to access this resource.",
      });
    }

  } catch (error) {
    console.error("Error in RbacUpdateMiddleware:", error);

    return res
      .status(500)
      .send(Response.sendResponse(false, null, "Internal server error", 500));
  }
};

module.exports = { RbacCreateUpdateMiddleware, CreateRoleMiddleware,RbacCreateMiddleware ,RbacGetAllMiddleware};
