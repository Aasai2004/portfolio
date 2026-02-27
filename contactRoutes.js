const express = require("express");
const Contact = require("./contactModel");

const router = express.Router();

// Very small helper to sanitize basic text input
function sanitizeText(value) {
  if (typeof value !== "string") return "";
  // Trim whitespace and strip very basic HTML special characters
  return value.trim().replace(/[<>]/g, "");
}

function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

// POST /api/contact
router.post("/contact", async (req, res) => {
  try {
    let { name, email, message } = req.body || {};

    // Sanitize values
    name = sanitizeText(name);
    email = sanitizeText(email).toLowerCase();
    message = sanitizeText(message);

    // Validate presence
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        error: "All fields (name, email, message) are required.",
      });
    }

    // Validate email format
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid email address.",
      });
    }

    // Create and save contact document
    const contact = new Contact({
      name,
      email,
      message,
    });

    await contact.save();

    return res.status(201).json({
      success: true,
      message: "Thank you! Your message has been received.",
    });
  } catch (error) {
    console.error("Error saving contact:", error);
    return res.status(500).json({
      success: false,
      error: "Something went wrong while saving your message. Please try again.",
    });
  }
});

module.exports = router;

