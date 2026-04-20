import express from "express";
import Affiliate from "../models/affiliateModel.js";

const router = express.Router();

// REGISTER AS AFFILIATE
router.post("/register", async (req, res) => {
  try {
    const { name, email, website, socialMedia } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const affiliateExists = await Affiliate.findOne({ email });

    if (affiliateExists) {
      return res.status(400).json({ message: "Affiliate already exists with this email" });
    }

    const affiliate = await Affiliate.create({
      name,
      email,
      website: website || "",
      socialMedia: socialMedia || "",
    });

    res.status(201).json({
      affiliate: {
        _id: affiliate._id,
        name: affiliate.name,
        email: affiliate.email,
        website: affiliate.website,
        socialMedia: affiliate.socialMedia,
        referralCode: affiliate.referralCode,
        status: affiliate.status,
        commissionRate: affiliate.commissionRate,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ALL AFFILIATES (admin only)
router.get("/", async (req, res) => {
  try {
    const affiliates = await Affiliate.find({});
    res.json(affiliates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET AFFILIATE BY REFERRAL CODE
router.get("/:referralCode", async (req, res) => {
  try {
    const affiliate = await Affiliate.findOne({ referralCode: req.params.referralCode });
    if (affiliate) {
      res.json(affiliate);
    } else {
      res.status(404).json({ message: "Affiliate not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;