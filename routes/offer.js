const express = require("express");
const cloudinary = require("cloudinary").v2;
const router = express.Router();

const isAuthenticated = require("../middlewares/isAuthenticated");
const convertToBase64 = require("../utils/convertToBase64");

const Offer = require("../models/Offer");

const fileUpload = require("express-fileupload");

router.post(
  "/offer/publish",
  isAuthenticated,
  fileUpload(),
  async (req, res) => {
    console.log("route POST /offer/publish");

    try {
      const { title, description, price, condition, city, brand, size, color } =
        req.body;
      if (!title || !price || !req.files?.picture) {
        return res.status(406).json({ message: "missing informations" });
      }

      // On peut créer une offre s'il y a un title, un prix et une photo

      const newOffer = new Offer({
        product_name: title,
        product_description: description,
        product_price: price,
        product_details: [
          {
            MARQUE: brand,
          },
          {
            TAILLE: size,
          },
          {
            ÉTAT: condition,
          },
          {
            COULEUR: color,
          },
          {
            EMPLACEMENT: city,
          },
        ],
        owner: req.user._id,
      });

      // Convertion du buffer de l'image en base64
      const imageBase64 = convertToBase64(req.files.picture);
      // console.log(imageBase64);

      // Enregistrement de l'image dans Cloudinary
      const result = await cloudinary.uploader.upload(imageBase64, {
        folder: "/vinted/2025",
      });
      console.log(result);

      // Ajoute de la clé de l'image à l'offre nouvellement créée
      newOffer.product_image = result;

      // Sauvegarde de la nouvelle offre dans le DB
      await newOffer.save();

      res.status(201).json(newOffer);
    } catch (error) {
      console.log(error);

      res
        .status(500)
        .json({ message: "error while creating a new offer", error: error });
    }
  }
);

router.get("/offers", async (req, res) => {
  try {
    const offers = await Offer.find({ price: { $gte: req.query } });
    console.log(offers);
  } catch (error) {
    console.log(error);

    res
      .status(500)
      .json({ message: "error while searching an offer", error: error });
  }
});

module.exports = router;
