// Source sheet (same rows as data/invoices.csv) and portal fields.
// Row 6 has a negative amount on purpose: it triggers the business rule.
const ROWS = [
  {inv:"INV-1041", vendor:"Sharma Traders", email:"accounts@sharmatraders.in", amount:"12500", date:"02-12-2026"},
  {inv:"INV-1042", vendor:"Punjab Paper Co", email:"billing@punjabpaper.in", amount:"4380", date:"02-12-2026"},
  {inv:"INV-1043", vendor:"Kashmir Dry Fruits", email:"orders@kdf.co.in", amount:"21900", date:"03-12-2026"},
  {inv:"INV-1044", vendor:"Ludhiana Hosiery", email:"ar@ldhhosiery.in", amount:"7600", date:"03-12-2026"},
  {inv:"INV-1045", vendor:"Phagwara Prints", email:"pay@phgprints.in", amount:"1150", date:"04-12-2026"},
  {inv:"INV-1046", vendor:"Amritsar Steel", email:"finance@asrsteel.in", amount:"-4500", date:"04-12-2026"},
  {inv:"INV-1047", vendor:"Jalandhar Sports", email:"bills@jalsports.in", amount:"9800", date:"05-12-2026"},
  {inv:"INV-1048", vendor:"Mohali IT Hub", email:"ap@mohaliit.in", amount:"33000", date:"05-12-2026"},
];
const FIELDS = [
  {key:"inv", label:"Invoice No"}, {key:"vendor", label:"Vendor name"},
  {key:"email", label:"Vendor email"}, {key:"amount", label:"Amount (Rs)"},
  {key:"date", label:"Invoice date"},
];
