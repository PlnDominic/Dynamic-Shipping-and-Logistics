import { ghanaRegions, ghanaCities } from "./ghana-data";

export interface Country {
  name: string;
  code: string;
  flag?: string;
}

// Main countries of operation with Ghana as default
export const getCountries = (): Country[] => {
  return [
    { name: "Ghana", code: "GH" },
    { name: "Nigeria", code: "NG" },
    { name: "South Africa", code: "ZA" },
    { name: "Kenya", code: "KE" },
    { name: "Egypt", code: "EG" },
    { name: "Morocco", code: "MA" },
    { name: "Uganda", code: "UG" },
    { name: "Tanzania", code: "TZ" },
    { name: "Ethiopia", code: "ET" },
    { name: "Ivory Coast", code: "CI" },
    { name: "Cameroon", code: "CM" },
    { name: "Senegal", code: "SN" },
    { name: "United Kingdom", code: "GB" },
    { name: "United States", code: "US" },
    { name: "Canada", code: "CA" },
    { name: "Germany", code: "DE" },
    { name: "France", code: "FR" },
    { name: "China", code: "CN" },
    { name: "India", code: "IN" },
    { name: "Australia", code: "AU" },
  ];
};

// Get regions for a specific country
export const getRegionsByCountry = (countryCode: string): string[] => {
  switch (countryCode) {
    case "GH":
      return ghanaRegions;
    case "US":
      return ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"];
    case "GB":
      return ["England", "Scotland", "Wales", "Northern Ireland"];
    default:
      return []; // For other countries, return empty array or implement as needed
  }
};

// Get cities for a specific region in a country
export const getCitiesByRegion = (countryCode: string, region: string): string[] => {
  if (countryCode === "GH" && region in ghanaCities) {
    return ghanaCities[region];
  }
  
  // Add other countries' cities as needed
  return [];
};

// For demonstration, we'd use a real API in production
export const getPostalCodes = async (
  countryCode: string,
  region: string,
  city: string
): Promise<string[]> => {
  // This is a mock function
  // In a real app, you would fetch from an API
  
  // For Ghana, return a list of mock postal codes
  if (countryCode === "GH") {
    // Generate some fake postal codes based on the city name
    const cityPrefix = city.substring(0, 2).toUpperCase();
    return [
      `${cityPrefix}100`, 
      `${cityPrefix}200`, 
      `${cityPrefix}300`, 
      `${cityPrefix}400`, 
      `${cityPrefix}500`
    ];
  }
  
  return [];
}; 