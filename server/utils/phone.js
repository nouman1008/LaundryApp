function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("0092")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `92${digits.slice(1)}`;
  else if (!digits.startsWith("92")) digits = `92${digits}`;
  return digits;
}
function isValidPhone(value) {
  return /^923[0-9]{9}$/.test(normalizePhone(value));
}
module.exports = { normalizePhone, isValidPhone };
