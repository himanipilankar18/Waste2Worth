import mongoose from "mongoose";

const donorDisableRequestSchema = new mongoose.Schema({
  donor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  reportsCount: { 
    type: Number, 
    required: true,
    default: 0
  },
  reports: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Report" 
  }],
  status: { 
    type: String, 
    enum: ["pending", "approved", "rejected"], 
    default: "pending" 
  }
}, { timestamps: true });

export default mongoose.model("DonorDisableRequest", donorDisableRequestSchema);



