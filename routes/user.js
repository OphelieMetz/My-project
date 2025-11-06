const express = require("express");
const uid2 = require("uid2");
const SHA256 = require("crypto-js/sha256");
const encBase64 = require("crypto-js/enc-base64");

const router = express.Router();

const User = require("../models/User");

// SIGN UP - CREATE A USER

router.post("/user/signup", async (req, res) => {
  try {
    // console.log(req.body);

    const salt = uid2(16);
    // console.log(salt);

    const hash = SHA256(req.body.password + salt).toString(encBase64);
    // console.log(hash);

    const token = uid2(64);
    // console.log(token);

    const newUser = new User({
      email: req.body.email,
      account: {
        username: req.body.username,
        // avatar: Object, // nous verrons plus tard comment uploader une image
      },
      newsletter: req.body.newsletter,
      token: token,
      hash: hash,
      salt: salt,
    });

    const allEmails = await User.findOne({ email: req.body.email });
    // console.log(allEmails);

    const username = newUser.account.username;

    if (!username) {
      return res.status(400).json({ message: "you need to insert a username" });
    } else if (allEmails) {
      return res
        .status(400)
        .json({ message: "this email is already linked to another account" });
    } else {
      console.log(newUser);

      await newUser.save();
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "error creating user", error: error });
  }
});

module.exports = router;
