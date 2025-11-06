require("dotenv").config(); // package à installer !!

const express = require("express");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const cors = require("cors");

mongoose.connect(process.env.MONGODB_URI);
// mongoose.connect("mongodb://localhost:27017/vinted");

// Imports des routers

const userRoutes = require("./routes/user");
const offerRoutes = require("./routes/offer");

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.json({ message: "route /", method: "GET" });
});

// Configiuration de Cloudinary

cloudinary.config({
  cloud_name: "dq1ma9vf4",
  api_key: "951431352397232",
  api_secret: "u8BbWDnT0w16mMT5RK14gjyTVcI",
});

// Utilisation des routers

app.use(userRoutes);
app.use(offerRoutes);

app.all(/.*/, (req, res) => {
  res.status(404).json({ message: "route not found" });
});

app.listen(process.env.PORT, () => {
  console.log("server has started 🥳");
});
