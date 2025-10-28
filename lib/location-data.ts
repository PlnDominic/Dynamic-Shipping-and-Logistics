import { useState, useEffect } from 'react';

// Define Country interface since shipping-calculator was removed
export interface Country {
  name: {
    common: string;
    official: string;
  };
  cca2: string;
  currencies?: Record<string, { name: string; symbol: string }>;
}

/**
 * Fetches all countries from the REST Countries API
 * @returns Promise containing array of country objects
 */
async function fetchAllCountries(): Promise<Country[]> {
  try {
    const response = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2,cca3,region,subregion,currencies,capital,flag,flags');
    
    if (!response.ok) {
      throw new Error(`Failed to fetch countries: ${response.status}`);
    }
    
    const data: Country[] = await response.json();
    return data.sort((a, b) => a.name.common.localeCompare(b.name.common));
  } catch (error) {
    console.error('Error fetching countries:', error);
    return []; // Return empty array as fallback
  }
}

/**
 * Formats country data for use in select dropdowns
 * @param countries Array of countries from API
 * @returns Array of objects with name and code (ISO 3166-1 alpha-2)
 */
function formatCountriesForDropdown(countries: Country[]): { name: string; code: string }[] {
  return countries.map(country => ({
    name: country.name.common,
    code: country.cca2,
  }));
}

// Types for location data
interface LocationData {
  countries: Array<{ name: string; code: string }>;
  regions: string[];
  cities: string[];
  postalCodes: string[];
  selectedCountry: string;
  selectedRegion: string;
  selectedCity: string;
  setSelectedCountry: (country: string) => void;
  setSelectedRegion: (region: string) => void;
  setSelectedCity: (city: string) => void;
}

// Ghana regions and cities data
const ghanaRegions = [
  'Greater Accra',
  'Ashanti',
  'Western',
  'Eastern',
  'Central',
  'Northern',
  'Upper East',
  'Upper West',
  'Volta',
  'Bono East',
  'Bono',
  'Ahafo',
  'Oti',
  'Western North',
  'Savannah',
  'North East',
];

// Sample cities by region (just a few examples for each)
const ghanaCities: Record<string, string[]> = {
  'Greater Accra': ['Accra', 'Tema', 'Madina', 'Teshie', 'Ashaiman'],
  'Ashanti': ['Kumasi', 'Obuasi', 'Bekwai', 'Ejisu', 'Mampong'],
  'Western': ['Takoradi', 'Sekondi', 'Tarkwa', 'Axim', 'Prestea'],
  'Eastern': ['Koforidua', 'Nsawam', 'Nkawkaw', 'Akosombo', 'Somanya'],
  'Central': ['Cape Coast', 'Winneba', 'Kasoa', 'Elmina', 'Apam'],
  'Northern': ['Tamale', 'Yendi', 'Savelugu', 'Damongo', 'Bimbilla'],
  'Upper East': ['Bolgatanga', 'Navrongo', 'Bawku', 'Zebilla', 'Garu'],
  'Upper West': ['Wa', 'Lawra', 'Jirapa', 'Nandom', 'Tumu'],
  'Volta': ['Ho', 'Hohoe', 'Keta', 'Kpando', 'Anloga'],
  'Bono East': ['Techiman', 'Kintampo', 'Nkoranza', 'Atebubu', 'Kwame Danso'],
  'Bono': ['Sunyani', 'Berekum', 'Dormaa Ahenkro', 'Wenchi', 'Nsoatre'],
  'Ahafo': ['Goaso', 'Hwidiem', 'Kenyasi', 'Kukuom', 'Duayaw Nkwanta'],
  'Oti': ['Dambai', 'Kadjebi', 'Jasikan', 'Nkwanta', 'Kete Krachi'],
  'Western North': ['Sefwi Wiawso', 'Bibiani', 'Enchi', 'Akontombra', 'Juaboso'],
  'Savannah': ['Damongo', 'Salaga', 'Bole', 'Sawla', 'Daboya'],
  'North East': ['Nalerigu', 'Gambaga', 'Walewale', 'Chereponi', 'Bunkpurugu'],
};

// Sample postal codes by region
const ghanaPostalCodes: Record<string, string[]> = {
  'Greater Accra': ['00233', '00234', '00235'],
  'Ashanti': ['00240', '00241', '00242'],
  // Add more as needed
};

// Nigeria data
const nigeriaRegions = ['Lagos', 'Abuja', 'Rivers', 'Kano', 'Oyo'];
const nigeriaCities: Record<string, string[]> = {
  'Lagos': ['Ikeja', 'Victoria Island', 'Lekki', 'Surulere'],
  'Abuja': ['Central District', 'Asokoro', 'Maitama', 'Wuse'],
  'Rivers': ['Port Harcourt', 'Bonny', 'Eleme', 'Obio-Akpor'],
  'Kano': ['Kano Municipal', 'Fagge', 'Dala', 'Gwale'],
  'Oyo': ['Ibadan', 'Ogbomosho', 'Iseyin', 'Oyo'],
};

// Maps country codes to regions data
const countryRegionsMap: Record<string, string[]> = {
  'GH': ghanaRegions,
  'NG': nigeriaRegions,
  // Add other countries as needed
};

// Maps country codes to cities data
const countryCitiesMap: Record<string, Record<string, string[]>> = {
  'GH': ghanaCities,
  'NG': nigeriaCities,
  // Add other countries as needed
};

// Maps country codes to postal codes data
const countryPostalCodesMap: Record<string, Record<string, string[]>> = {
  'GH': ghanaPostalCodes,
  // Add other countries as needed
};

/**
 * Custom hook to handle location data
 * @param defaultCountry Default country code (e.g., 'GH')
 * @returns Object with countries, regions, cities, selected values, and setter functions
 */
export function useLocationData(defaultCountry: string = 'GH'): LocationData {
  const [countries, setCountries] = useState<Array<{ name: string; code: string }>>([]);
  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Fetch countries from the API
  useEffect(() => {
    async function loadCountries() {
      try {
        const countriesData = await fetchAllCountries();
        const formattedCountries = formatCountriesForDropdown(countriesData);
        setCountries(formattedCountries);
      } catch (error) {
        console.error("Failed to load countries:", error);
        // Fallback to basic countries if API fails
        setCountries([
          { name: 'Ghana', code: 'GH' },
          { name: 'Nigeria', code: 'NG' },
          { name: 'United States', code: 'US' },
          { name: 'United Kingdom', code: 'GB' },
          { name: 'China', code: 'CN' },
        ]);
      } finally {
        setIsLoading(false);
      }
    }
    
    loadCountries();
  }, []);

  // Reset region when country changes
  useEffect(() => {
    setSelectedRegion('');
  }, [selectedCountry]);

  // Reset city when region changes
  useEffect(() => {
    setSelectedCity('');
  }, [selectedRegion]);

  // Get regions for the selected country
  const regions = countryRegionsMap[selectedCountry] || [];
  
  // Get cities for the selected region
  const cities = selectedRegion && countryCitiesMap[selectedCountry] 
    ? countryCitiesMap[selectedCountry][selectedRegion] || []
    : [];
  
  // Get postal codes for the selected region
  const postalCodes = selectedRegion && countryPostalCodesMap[selectedCountry] 
    ? countryPostalCodesMap[selectedCountry][selectedRegion] || []
    : [];

  return {
    countries,
    regions,
    cities,
    postalCodes,
    selectedCountry,
    selectedRegion,
    selectedCity,
    setSelectedCountry,
    setSelectedRegion,
    setSelectedCity,
  };
} 