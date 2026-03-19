export const INDIAN_STATES = [
  "All",
  "Andhra Pradesh",
  "Arunachal Pradesh", 
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
]

export const CATEGORIES = [
  "general",
  "obc",
  "sc",
  "st",
  "ews"
]

export const EDUCATION_LEVELS = [
  "10th",
  "12th",
  "diploma",
  "graduate",
  "btech",
  "be",
  "bsc",
  "bcom",
  "ba",
  "barch",
  "bpharma",
  "llb",
  "b.ed",
  "postgraduate",
  "mtech",
  "me",
  "msc",
  "mcom",
  "ma",
  "m.arch",
  "mpharma",
  "llm",
  "m.ed",
  "phd",
  "other"
]

export const GENDERS = ["male", "female", "other"]

export const EMPLOYMENT_STATUSES = [
  "student", 
  "unemployed", 
  "self_employed", 
  "salaried", 
  "business", 
  "farmer",
  "homemaker"
]

export const DISABILITY_STATUSES = ["none", "yes", "pwbd"]

export const RURAL_URBAN = ["rural", "urban"]

export const BPL_STATUSES = ["no", "yes"]

export const SCHOOL_LEVELS = ["10th", "12th"];

export const getMaxSems = (level) => {
  const map = {
    graduate: 6,
    bsc: 6,
    bcom: 6,
    ba: 6,
    'b.ed': 6,
    btech: 8,
    be: 8,
    barch: 8,
    bpharma: 6,
    llb: 10,
    mtech: 4,
    me: 4,
    msc: 4,
    mcom: 4,
    ma: 4,
    default: 6
  };
  return map[level?.toLowerCase()] || 6;
};

