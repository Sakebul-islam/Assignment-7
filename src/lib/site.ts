// Links shared by the public header and footer. Anchors point at sections on the home page.

export const NAV_LINKS = [
  { href: "/rooms", label: "Rooms" },
  { href: "/properties", label: "Properties" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
] as const;

export const CONTACT_EMAIL = "hello@roommatehub.com";

export const EXTERNAL_LINKS = {
  apiDocs: "https://documenter.getpostman.com/view/43098158/2sBYPwWWtg",
  repo: "https://github.com/Sakebul-islam/Assignment-6",
} as const;

// Popular Dhaka areas used by the home page strip and quick filters
export const POPULAR_AREAS = [
  "Dhanmondi",
  "Gulshan",
  "Banani",
  "Mirpur",
  "Uttara",
  "Mohammadpur",
  "Farmgate",
  "Bashundhara",
  "Badda",
  "Khilgaon",
  "Motijheel",
  "Lalmatia",
] as const;
