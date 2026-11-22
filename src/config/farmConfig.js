/**
 * =============================================================================
 * SISODIYA FARM ROSES — BUSINESS, CONTACT & PAYMENT CONFIGURATION
 * =============================================================================
 * Enter your 100% genuine business details below.
 * When you fill these values, they will automatically update across the entire
 * website: Navbar, Footer, Contact Page, WhatsApp Buttons, Checkout, and Wholesale.
 */

export const farmConfig = {
  // Farm & Brand Identity
  farmName: "Sisodiya Farm Roses",
  tagline: "Fresh From Our Farm",
  city: "Dungarpur",
  state: "Rajasthan",
  country: "India",

  // 1. Direct Contact Phone (e.g. "+91 98765 43210")
  // Leave empty "" until provided. The website will show a placeholder or call prompt.
  phone: "9256262984",

  // 2. WhatsApp Business Number (with country code, digits only, e.g. "919876543210")
  // Leave empty "" until provided.
  whatsappNumber: "8875796506",

  // 3. Official Email Address (e.g. "contact@sisodiyafarmroses.com")
  // Leave empty "" until provided.
  email: "kuldeepsinghsisodiya57@gmail.com",

  // 4. Exact Farm Estate & Postal Address in Dungarpur, Rajasthan
  // e.g. "Sisodiya Farm Estate, Post Office XYZ, Dungarpur, Rajasthan - 314001"
  address: "Sisodiya Farm, Rajasthan 314001",

  // 5. Postal PIN Code in Dungarpur, Rajasthan (e.g. "314001")
  pincode: "314001",

  // 6. Farm Operating & Harvest Hours
  operatingHours: "Monday to Sunday: 6:00 AM – 8:00 PM IST (Dawn Harvest cut at 5:00 AM)",

  // 7. UPI Payment Configuration for Direct Checkout Payments
  // Fill your valid UPI ID here (e.g. "sisodiyafarm@upi", "9256262984@paytm", "sisodiya@okhdfcbank").
  // When provided, customers can scan the auto-generated live UPI QR code or tap to pay via GPay / PhonePe / Paytm.
  upiId: "9256262984@ybl",
  upiName: "Sisodiya Farm Roses",
  upiPayeeName: "Sisodiya Farm Roses",

  // Daily Production Capacity reference
  dailyCapacity: "500 – 1,000 Roses Daily",
  harvestTime: "5:00 AM Dawn Harvest",
};

/**
 * Helper to build a clean WhatsApp URL
 * @param {string} message - Custom message to pre-fill
 * @returns {string} wa.me URL
 */
export const getWhatsAppUrl = (message = "Hello Sisodiya Farm Roses! I would like to inquire about today's fresh harvest.") => {
  const cleanNumber = (farmConfig.whatsappNumber || "").replace(/[^0-9]/g, "");
  const encodedMsg = encodeURIComponent(message);

  if (cleanNumber) {
    return `https://wa.me/${cleanNumber}?text=${encodedMsg}`;
  }
  // If no number is set yet, link to WhatsApp web search or prompt
  return `https://wa.me/?text=${encodedMsg}`;
};

/**
 * Helper to check if contact details are filled
 */
export const hasContactDetails = () => {
  return Boolean(farmConfig.phone || farmConfig.whatsappNumber || farmConfig.email);
};

export default farmConfig;
