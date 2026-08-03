const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

const issueSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: ["Pothole", "Garbage", "Streetlight", "Water Leakage", "Sewage", "Road Damage", "Public Property Damage", "Other"],
      required: true,
    },
    photo: { type: String, default: "" }, // base64 data URL — see README for why, and Cloudinary upgrade path
    resolutionPhoto: { type: String, default: "" }, // uploaded by authority when marking resolved
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      address: { type: String, default: "" },
    },
    status: {
      type: String,
      enum: ["Reported", "Acknowledged", "In Progress", "Resolved"],
      default: "Reported",
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [commentSchema],
    possibleDuplicateOf: [{ type: mongoose.Schema.Types.ObjectId, ref: "Issue" }],
    priorityScore: { type: Number, default: 0 },
    priorityTier: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Low" },
    resolvedAt: { type: Date, default: null }, // when it was actually marked Resolved — used for SLA + reopen window
    reopenHistory: [
      {
        reopenedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        reopenedByName: { type: String },
        reason: { type: String },
        reopenedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Issue", issueSchema);
