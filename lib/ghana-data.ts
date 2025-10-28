// Ghana regions data
export const ghanaRegions = [
  "Greater Accra",
  "Ashanti",
  "Western",
  "Eastern",
  "Central",
  "Volta",
  "Northern",
  "Upper East",
  "Upper West",
  "Bono",
  "Bono East",
  "Ahafo",
  "Western North",
  "Oti",
  "Savannah",
  "North East",
];

// Major cities per region
export const ghanaCities: Record<string, string[]> = {
  "Greater Accra": ["Accra", "Tema", "Madina", "Teshie", "Ashaiman", "Adenta", "La"],
  "Ashanti": ["Kumasi", "Obuasi", "Bekwai", "Ejisu", "Mampong", "Konongo"],
  "Western": ["Sekondi-Takoradi", "Tarkwa", "Axim", "Agona Nkwanta", "Bogoso"],
  "Eastern": ["Koforidua", "Nkawkaw", "Mpraeso", "Nsawam", "Suhum", "Akosombo"],
  "Central": ["Cape Coast", "Winneba", "Elmina", "Kasoa", "Apam", "Agona Swedru"],
  "Volta": ["Ho", "Keta", "Hohoe", "Anloga", "Kpando", "Aflao"],
  "Northern": ["Tamale", "Yendi", "Savelugu", "Bimbilla", "Gushegu"],
  "Upper East": ["Bolgatanga", "Navrongo", "Bawku", "Zebilla", "Tongo"],
  "Upper West": ["Wa", "Tumu", "Lawra", "Jirapa", "Nandom"],
  "Bono": ["Sunyani", "Dormaa Ahenkro", "Berekum", "Wenchi", "Nsoatre"],
  "Bono East": ["Techiman", "Kintampo", "Nkoranza", "Atebubu", "Yeji"],
  "Ahafo": ["Goaso", "Duayaw Nkwanta", "Hwidiem", "Kukuom", "Acherensua"],
  "Western North": ["Sefwi Wiawso", "Bibiani", "Juaboso", "Enchi", "Bodi"],
  "Oti": ["Dambai", "Jasikan", "Kadjebi", "Nkwanta", "Kete Krachi"],
  "Savannah": ["Damongo", "Salaga", "Bole", "Sawla", "Buipe"],
  "North East": ["Nalerigu", "Walewale", "Gambaga", "Chereponi", "Yunyoo"],
};

// Currency info
export const ghanaCurrency = {
  code: "GHS",
  symbol: "₵",
  name: "Ghana Cedi"
};

// Format currency in GHS
export const formatGhsCurrency = (amount: number): string => {
  return `${ghanaCurrency.symbol}${amount.toFixed(2)}`;
}; 