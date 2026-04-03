import axios from 'axios';

// const { BREVO_EMAIL, BREVO_API_KEY } = process.env;
export const sendOtpEmail = async (toEmail, otp) => {
  const { BREVO_EMAIL, BREVO_API_KEY } = process.env;

  try {

    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          email: BREVO_EMAIL
        },
        to: [
          {
            email: toEmail
          }
        ],
        subject: "Your OTP Code",
        htmlContent: `
          <h2>OTP Verification</h2>
          <p>Your OTP is:</p>
          <h1>${otp}</h1>
          <p>This OTP expires in 5 minutes.</p>
        `
      },
      {
        headers: {
          "api-key": BREVO_API_KEY,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("Email sent successfully");
    console.log(response.data);

  } catch (error) {
    console.log("Error sending email");
    console.log(error.response?.data || error.message);
  }
};
