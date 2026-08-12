/**
 * EmailJS Configuration Placeholder
 * Replace these configuration keys with your EmailJS dashboard details when ready for production.
 * EmailJS is used to send Email OTP verification codes during user login/registration.
 */
export const EMAILJS_CONFIG = {
  SERVICE_ID: process.env.VITE_EMAILJS_SERVICE_ID || "YOUR_EMAILJS_SERVICE_ID",
  TEMPLATE_ID: process.env.VITE_EMAILJS_TEMPLATE_ID || "YOUR_EMAILJS_TEMPLATE_ID",
  PUBLIC_KEY: process.env.VITE_EMAILJS_PUBLIC_KEY || "YOUR_EMAILJS_PUBLIC_KEY",
  IS_ENABLED: false // Set to true when valid credentials are provided
};
