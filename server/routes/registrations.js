const express = require("express");
const mongoose = require("mongoose");
const Workshop = require("../models/Workshop");
const Registration = require("../models/Registration");

const router = express.Router();

router.post("/", async (req, res, next) => {
  let seatReserved = false;
  let workshopId;

  try {
    const { studentName, rollNumber, workshopId: requestedWorkshopId } = req.body || {};

    if (
      typeof studentName !== "string" ||
      !studentName.trim() ||
      typeof rollNumber !== "string" ||
      !rollNumber.trim()
    ) {
      return res.status(400).json({ message: "Student name and roll number are required" });
    }
    if (!requestedWorkshopId || !mongoose.isValidObjectId(requestedWorkshopId)) {
      return res.status(400).json({ message: "A valid workshop is required" });
    }
    workshopId = requestedWorkshopId;

    const workshop = await Workshop.findOneAndUpdate(
      { _id: workshopId, availableSeats: { $gt: 0 } },
      { $inc: { availableSeats: -1 } },
      { new: true }
    );

    if (!workshop) {
      const exists = await Workshop.exists({ _id: workshopId });
      return res.status(exists ? 409 : 404).json({
        message: exists ? "This workshop has no seats available" : "Workshop not found",
      });
    }
    seatReserved = true;

    const registration = await Registration.create({
      studentName,
      rollNumber,
      workshop: workshopId,
    });
    seatReserved = false;

    res.status(201).json({
      message: "Registration successful",
      registration,
      availableSeats: workshop.availableSeats,
    });
  } catch (error) {
    if (seatReserved) {
      try {
        await Workshop.updateOne({ _id: workshopId }, { $inc: { availableSeats: 1 } });
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "This roll number is already registered for this workshop" });
    }
    next(error);
  }
});

module.exports = router;
