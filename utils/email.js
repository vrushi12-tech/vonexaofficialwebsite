const { Resend } = require("resend");
const crypto = require("crypto");

const resend = new Resend(process.env.RESEND_API_KEY);

// Generates a code like VNX-482915037264 (VNX + 12 digits)
const generateClientCode = () => {
  let digits = "";
  for (let i = 0; i < 12; i++) {
    digits += crypto.randomInt(10);
  }
  return `VNX-${digits}`;
};

const sendEnquiryEmail = async (enquiry, clientCode) => {
  const code = clientCode || enquiry.clientCode || generateClientCode();

  const { data, error } = await resend.emails.send({
    from: "Vonexa <team@vonexa.in>",
    to: ["team@vonexa.in"],
    replyTo: enquiry.email,
    subject: `New Client Enquiry - ${enquiry.name} (${code})`,
    html: `
      <h2>New Client Enquiry</h2>

      <p><strong>Client Code:</strong> ${code}</p>
      <p><strong>Name:</strong> ${enquiry.name}</p>
      <p><strong>Email:</strong> ${enquiry.email}</p>
      <p><strong>Phone:</strong> ${enquiry.phone}</p>
      <p><strong>Service:</strong> ${enquiry.service}</p>
      <p><strong>Message:</strong> ${enquiry.message}</p>
    `
  });

  if (error) {
    throw new Error(error.message);
  }

  console.log("Resend email ID:", data.id);
  return data;
};

const sendClientConfirmationEmail = async (enquiry, clientCode) => {
  const code = clientCode || enquiry.clientCode || generateClientCode();

  const { data, error } = await resend.emails.send({
    from: "Vonexa <team@vonexa.in>",
    to: [enquiry.email],

    subject: "We received your enquiry — Vonexa",

    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">

        <h2>Thank you for contacting Vonexa!</h2>

        <p>Hi ${enquiry.name},</p>

        <p>
          Thank you for reaching out to <strong>Vonexa</strong>.
          We have successfully received your enquiry.
        </p>

        <p>
          Your Client Code: <strong>${code}</strong><br>
          Please quote this code in any future communication with us.
        </p>

        <p>
          Our team will review your requirements and get back to you soon.
        </p>

        <hr>

        <h3>Your Enquiry</h3>

        <p>
          <strong>Service:</strong> ${enquiry.service}
        </p>

        <p>
          <strong>Phone:</strong> ${enquiry.phone}
        </p>

        <p>
          <strong>Message:</strong><br>
          ${enquiry.message}
        </p>

        <hr>

        <p>
          Regards,<br>
          <strong>Team Vonexa</strong><br>
          team@vonexa.in
        </p>

      </div>
    `
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

// Use this: creates ONE code and sends the same code to admin and client
const sendEnquiryEmails = async (enquiry) => {
  const clientCode = generateClientCode();

  await sendEnquiryEmail(enquiry, clientCode);
  await sendClientConfirmationEmail(enquiry, clientCode);

  return clientCode; // save this in your database / Excel sheet
};

module.exports = {
  generateClientCode,
  sendEnquiryEmail,
  sendClientConfirmationEmail,
  sendEnquiryEmails
};
