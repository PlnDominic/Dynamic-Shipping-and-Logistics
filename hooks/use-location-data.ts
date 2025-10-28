import { useState, useEffect } from 'react';
import { getCountries, getRegionsByCountry, getCitiesByRegion, getPostalCodes, Country } from '@/lib/api-service';

interface LocationData {
  countries: Country[];
  regions: string[];
  cities: string[];
  postalCodes: string[];
  isLoading: boolean;
  setSelectedCountry: (code: string) => void;
  setSelectedRegion: (region: string) => void;
  setSelectedCity: (city: string) => void;
  selectedCountry: string;
  selectedRegion: string;
  selectedCity: string;
}

export function useLocationData(initialCountry = 'GH'): LocationData {
  const [countries, setCountries] = useState<Country[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [postalCodes, setPostalCodes] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState(initialCountry);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Fetch countries on mount
  useEffect(() => {
    const fetchCountries = () => {
      setIsLoading(true);
      try {
        const countriesData = getCountries();
        setCountries(countriesData);
      } catch (error) {
        console.error('Error fetching countries:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCountries();
  }, []);

  // Fetch regions when country changes
  useEffect(() => {
    if (selectedCountry) {
      try {
        const regionsData = getRegionsByCountry(selectedCountry);
        setRegions(regionsData);
        
        // Reset dependent fields
        setSelectedRegion('');
        setSelectedCity('');
        setCities([]);
        setPostalCodes([]);
      } catch (error) {
        console.error('Error fetching regions:', error);
      }
    }
  }, [selectedCountry]);

  // Fetch cities when region changes
  useEffect(() => {
    if (selectedCountry && selectedRegion) {
      try {
        const citiesData = getCitiesByRegion(selectedCountry, selectedRegion);
        setCities(citiesData);
        
        // Reset dependent fields
        setSelectedCity('');
        setPostalCodes([]);
      } catch (error) {
        console.error('Error fetching cities:', error);
      }
    }
  }, [selectedCountry, selectedRegion]);

  // Fetch postal codes when city changes
  useEffect(() => {
    if (selectedCountry && selectedRegion && selectedCity) {
      const fetchPostalCodes = async () => {
        try {
          const postalCodesData = await getPostalCodes(selectedCountry, selectedRegion, selectedCity);
          setPostalCodes(postalCodesData);
        } catch (error) {
          console.error('Error fetching postal codes:', error);
        }
      };

      fetchPostalCodes();
    }
  }, [selectedCountry, selectedRegion, selectedCity]);

  return {
    countries,
    regions,
    cities,
    postalCodes,
    isLoading,
    setSelectedCountry,
    setSelectedRegion,
    setSelectedCity,
    selectedCountry,
    selectedRegion,
    selectedCity
  };
} 