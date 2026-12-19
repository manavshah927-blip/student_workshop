const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
      maxlength: [100, "Student name cannot exceed 100 characters"],
    },
    rollNumber: {
      type: String,
      required: [true, "Roll number is required"],
      trim: true,
      uppercase: true,
      maxlength: [40, "Roll number cannot exceed 40 characters"],
    },
    workshop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workshop",
      required: true,
    },
  },
  { timestamps: true }
);

registrationSchema.index({ workshop: 1, rollNumber: 1 }, { unique: true });

module.exports = mongoose.model("Registration", registrationSchema);
