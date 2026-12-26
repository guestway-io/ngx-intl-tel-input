import * as lpn from 'google-libphonenumber';

import { Country } from '../model/country.model';

/**
 * The iso2 code of the country a parsed number belongs to, among the given countries. Undefined when none has its dial code.
 * @param countries countries to choose from, e.g. CountryCode's
 * @param number PhoneNumber object
 * @param selectedIso2 iso2 code of the selected country, kept while the number is incomplete when it has the same dial code
 */
export function getCountryIsoCode(
  countries: Pick<Country, 'iso2' | 'dialCode' | 'priority' | 'areaCodes'>[],
  number: lpn.PhoneNumber,
  selectedIso2?: string
): string | undefined {
  // List of all countries with the number's dial code (can be more than one. e.x. US, CA, DO, PR all have +1)
  const dialCode = String(number.getCountryCode());
  const candidates = countries.filter(c => c.dialCode === dialCode);

  // A complete number knows its own region (e.g. +7 9xx is Russia, +7 7xx is Kazakhstan).
  const regionCode = lpn.PhoneNumberUtil.getInstance().getRegionCodeForNumber(number)?.toLowerCase();
  if (candidates.some(c => c.iso2 === regionCode)) {
    return regionCode;
  }

  // An incomplete number can still start with an area code, which only secondary countries have in country-code.ts.
  // The last match wins.
  const nationalNumber = String(number.getNationalNumber());
  const areaCodeCountry = candidates.filter(c => c.areaCodes?.some(areaCode => nationalNumber.startsWith(areaCode))).pop();
  if (areaCodeCountry) {
    return areaCodeCountry.iso2;
  }

  if (candidates.some(c => c.iso2 === selectedIso2)) {
    return selectedIso2;
  }

  // Main countries have no area codes. When a dial code has several (e.g. +7 Russia and Kazakhstan), the lowest priority
  // wins, not the first one alphabetically.
  return candidates.filter(c => c.areaCodes === undefined).sort((a, b) => a.priority - b.priority)[0]?.iso2;
}
