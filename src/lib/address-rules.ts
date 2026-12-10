import { COUNTRIES, type Country } from './countries.data';
import type { BillingDetails } from './billing-types';

export const countryByCode = new Map(COUNTRIES.map(country => [country.code, country]));
export type AddressField = 'countryCode' | 'city' | 'addressLine1' | 'postalCode';
export const CITY_NOT_LISTED = 'Choose your city from the list. If it is not listed, choose the nearest city.';

const FALLBACK_POSTAL = /^[A-Z0-9][A-Z0-9 -]{1,9}$/;

export function postalExample(country: Country): string | null {
  if (!country.format) return null;
  let digit = 0;
  return country.format.replace(/[#@]/g, char => char === '@' ? 'A' : String(++digit % 10));
}

function postalValid(country: Country, value: string): boolean {
  const postal = value.trim().toUpperCase();
  if (!country.postal) return FALLBACK_POSTAL.test(postal);
  const pattern = new RegExp(country.postal);
  return pattern.test(postal) || pattern.test(postal.replace(/[\s-]/g, ''));
}

function addressValid(value: string): boolean {
  const address = value.trim();
  return address.length >= 5
    && /^[\p{Script=Latin}0-9\s.,'/#()-]+$/u.test(address)
    && /\d/.test(address)
    && /\p{L}{2,}/u.test(address)
    && !/(\p{L})\1{3,}/iu.test(address);
}

/** Format checks shared by the browser and the server action. City membership is checked separately against the dictionary. */
export function addressErrors(details: Pick<BillingDetails, AddressField>): Partial<Record<AddressField, string>> {
  const errors: Partial<Record<AddressField, string>> = {};
  const country = countryByCode.get(details.countryCode);
  if (!country) errors.countryCode = 'Choose your country from the list.';
  if (!details.city.trim()) errors.city = country ? CITY_NOT_LISTED : 'Choose your country first.';
  if (!addressValid(details.addressLine1)) errors.addressLine1 = 'Enter your street and house number in English letters.';
  if (country && !postalValid(country, details.postalCode)) {
    const example = postalExample(country);
    errors.postalCode = example ? `Enter a valid postal code for ${country.name}, for example ${example}.` : 'Enter your postal code. If your country has none, enter 00000.';
  }
  return errors;
}
