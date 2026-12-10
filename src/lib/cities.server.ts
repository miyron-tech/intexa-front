import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { addressErrors, CITY_NOT_LISTED, countryByCode } from './address-rules';
import type { BillingDetails } from './billing-types';

/** Returns the dictionary spelling of a city, or null when it is not listed for the country. */
async function canonicalCity(countryCode: string, city: string): Promise<string | null> {
  if (!countryByCode.has(countryCode)) return null;
  const names: string[] = JSON.parse(await readFile(join(process.cwd(), 'public', 'data', 'cities', `${countryCode}.json`), 'utf8'));
  const wanted = city.trim().toLowerCase();
  return names.find(name => name.toLowerCase() === wanted) ?? null;
}

/** Full server-side address check. Returns the normalised city, or the first error to show. */
export async function checkBillingAddress(details: BillingDetails): Promise<{ city: string } | { error: string }> {
  const [error] = Object.values(addressErrors(details));
  if (error) return { error };
  const city = await canonicalCity(details.countryCode, details.city);
  return city ? { city } : { error: CITY_NOT_LISTED };
}
