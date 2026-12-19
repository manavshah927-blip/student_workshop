const express = require("express");
const mongoose = require("mongoose");
const Workshop = require("../models/Workshop");
const Registration = require("../models/Registration");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const workshops = await Workshop.find().sort({ date: 1, createdAt: -1 }).lean();
    res.json(workshops);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const body = req.body || {};
    const workshop = await Workshop.create({
      name: body.name,
      trainerName: body.trainerName,
      date: body.date,
      availableSeats: body.availableSeats,
    });
    res.status(201).json(workshop);
  } catch (error) {
    next(error);
  }
});

router.get("/:id/registrations", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid workshop ID" });
    }

    const workshop = await Workshop.exists({ _id: req.params.id });
    if (!workshop) {
      return res.status(404).json({ message: "Workshop not found" });
    }

    const registrations = await Registration.find({ workshop: req.params.id })
      .sort({ createdAt: -1 })
      .select("studentName rollNumber createdAt")
      .lean();
    res.json(registrations);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid workshop ID" });
    }

    const workshop = await Workshop.findByIdAndDelete(req.params.id);
    if (!workshop) {
      return res.status(404).json({ message: "Workshop not found" });
    }

    await Registration.deleteMany({ workshop: workshop._id });
    res.json({ message: "Workshop and its registrations deleted" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
