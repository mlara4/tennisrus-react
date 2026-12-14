
export default async function handler(req, res) {
  // Accept POST requests only
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const { name, email, subject, message } = req.body || {};

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Please complete all fields."
      });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim();
    const cleanSubject = String(subject).trim();
    const cleanMessage = String(message).trim();

    // Validate field lengths
    if (
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanSubject.length > 150 ||
      cleanMessage.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields are too long."
      });
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // Escape HTML to prevent injected markup
    const escapeHTML = (value) =>
      value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]);

    // Check environment variables
    if (!process.env.RESEND_API_KEY ||
        !process.env.CONTACT_EMAIL) {
      console.error("Missing email environment variables");

      return res.status(500).json({
        success: false,
        message: "Email service is not configured."
      });
    }

    // Send email through Resend
    const response = await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "SWK Tennis <website@send.tennisrus.org>",
          to: [process.env.CONTACT_EMAIL],
          reply_to: cleanEmail,
          subject: `TennisRus Contact: ${cleanSubject}`,
          html: `
            <h2>New SWK Tennis Website Message</h2>
            <p><strong>Name:</strong> ${escapeHTML(cleanName)}</p>
            <p><strong>Email:</strong> ${escapeHTML(cleanEmail)}</p>
            <p><strong>Subject:</strong> ${escapeHTML(cleanSubject)}</p>
            <p><strong>Message:</strong></p>
            <p>${escapeHTML(cleanMessage).replace(/\n/g, "<br>")}</p>
          `,
          text: `
Name: ${cleanName}
Email: ${cleanEmail}
Subject: ${cleanSubject}

Message:
${cleanMessage}
          `
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Resend error:", result);

      return res.status(502).json({
        success: false,
        message: "Unable to send your message. Please try again."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your message has been sent successfully!"
    });

  } catch (error) {
    console.error("Contact API error:", error);

    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred."
    });
  }
}
