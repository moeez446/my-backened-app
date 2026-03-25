// ── DOB Validation ────────────────────────────────────────────────────────────
export const validateDOB = (dobDay, dobMonth, dobYear) => {
  const day   = parseInt(dobDay);
  const month = parseInt(dobMonth);
  const year  = parseInt(dobYear);

  if (!day || !month || !year)
    return "Day, month and year are required";

  if (isNaN(day) || isNaN(month) || isNaN(year))
    return "Day, month and year must be numbers";

  if (day < 1 || day > 31)
    return "Day must be between 1 and 31";

  if (month < 1 || month > 12)
    return "Month must be between 1 and 12";

  const currentYear = new Date().getFullYear();
  if (year < 1900 || year > currentYear)
    return `Year must be between 1900 and ${currentYear}`;

  // Valid date check (e.g. Feb 30 invalid)
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth()    !== month - 1 ||
    date.getDate()     !== day
  ) return "Invalid date (e.g. Feb 30 does not exist)";

  // Age check — 13 saal se kam nahi
  const today = new Date();
  let age = today.getFullYear() - year;
  if (
    today.getMonth() + 1 < month ||
    (today.getMonth() + 1 === month && today.getDate() < day)
  ) age--;

  if (age < 13)
    return "You must be at least 13 years old to register";

  return null;
};

// ── Gender Validation ─────────────────────────────────────────────────────────
export const validateGender = (gender) => {
  const validGenders = ["male", "female", "custom"];

  if (!gender)
    return "Gender is required";

  if (!validGenders.includes(gender.toLowerCase()))
    return "Gender must be male, female or custom";

  return null;
};