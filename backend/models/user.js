import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["donor", "ngo", "admin"], required: true },
  isVerified: { type: Boolean, default: false },
  verificationDoc: { type: String }, // store path to uploaded file
  // Indian phone number: 10 digits, starts 6-9
  phone: {
    type: String,
    required: [true, "Phone is required"],
    validate: {
      validator: (v) => /^[6-9][0-9]{9}$/.test(v || ""),
      message: "Phone must be a valid 10-digit Indian number",
    },
  },
  reviews: [{
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
    ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
    createdAt: { type: Date, default: Date.now }
  }],
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
}, { timestamps: true });

export default mongoose.model("User", userSchema);
