// Number of nights between two "YYYY-MM-DD" dates
export const getNights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;
  const diff = new Date(checkOut) - new Date(checkIn);
  return diff > 0 ? Math.round(diff / (1000 * 60 * 60 * 24)) : 0;
};

// Two date ranges clash if new check-in is before old check-out AND new check-out is after old check-in
export const isDateClash = (bookings, checkIn, checkOut) =>
  bookings.some(
    (b) => b.status !== "Cancelled" && checkIn < b.checkOut && checkOut > b.checkIn
  );

export const todayString = () => new Date().toISOString().split("T")[0];

export const formatINR = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

// Change this to the resort's WhatsApp number (country code + number)
export const WHATSAPP_NUMBER = "919000000000";
