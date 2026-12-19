const mongoose = require("mongoose");

const workshopSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Workshop name is required"],
      trim: true,
      maxlength: [120, "Workshop name cannot exceed 120 characters"],
    },
    trainerName: {
      type: String,
      required: [true, "Trainer name is required"],
      trim: true,
      maxlength: [100, "Trainer name cannot exceed 100 characters"],
    },
    date: {
      type: Date,
      required: [true, "Workshop date is required"],
    },
    availableSeats: {
      type: Number,
      required: [true, "Available seats are required"],
      min: [0, "Available seats cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Available seats must be a whole number",
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Workshop", workshopSchema);
