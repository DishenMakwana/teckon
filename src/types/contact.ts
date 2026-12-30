import type { LucideIcon } from "lucide-react";
import type { Country } from "react-phone-number-input";

export interface FormData {
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  city: string;
  country: string;
  subject: string;
  message: string;
}

export interface BusinessHourDay {
  name: string;
  hours: string;
  index: number;
}

export interface CountryCallingCodeInfo {
  iso: Country;
  name: string;
  code: string;
  label: string;
}

export interface CountryList {
  popularCountries: CountryCallingCodeInfo[];
  allCountries: CountryCallingCodeInfo[];
}

export interface ContactLink {
  icon: LucideIcon;
  title: string;
  content: string;
  href: string;
}
