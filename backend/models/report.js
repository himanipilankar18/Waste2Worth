import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
  donation: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Donation", 
    required: true 
  },
  ngo: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  donor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  reason: { 
    type: String, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ["open", "reviewed", "resolved", "ignored"], 
    default: "open" 
  }
}, { timestamps: true });

export default mongoose.model("Report", reportSchema);



