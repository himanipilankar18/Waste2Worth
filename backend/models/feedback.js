import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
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
  message: { 
    type: String, 
    required: true 
  }
}, { timestamps: true });

export default mongoose.model("Feedback", feedbackSchema);



