import Contact from "../models/contact.js";

// Create contact message
export const createContactMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const contactMessage = await Contact.create({
      name,
      email,
      message,
    });

    res.status(201).json({
      message: "Contact message submitted successfully",
      contactMessage,
    });
  } catch (err) {
    console.error("Contact message creation error:", err);
    res.status(500).json({ message: "Failed to submit contact message" });
  }
};

// Get all contact messages (admin only - optional)
export const getAllContactMessages = async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    console.error("Error fetching contact messages:", err);
    res.status(500).json({ message: "Error fetching contact messages" });
  }
};

