const User = require("../models/User");

const isAuthenticated = async (req, res, next) => {
  console.log("Middleware isAuthenticated");
  try {
    console.log(req.headers.authorization);
    if (!req.headers.authorization) {
      // On stop tout s'il n'y pas de bearer token
      return res.status(406).json({ message: "UnAuthorized 1" });
    }
    // Extraction du token
    const token = req.headers.authorization.replace("Bearer ", "");
    console.log(token);
    const user = await User.findOne({
      token: token,
    }).select("-salt -hash");

    // console.log(user);

    if (user) {
      req.user = user;
      next();
    } else {
      return res.status(406).json({ message: "Unauthorized 2" });
    }
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "UnAuthorized 3", error: error });
  }
};

module.exports = isAuthenticated;
