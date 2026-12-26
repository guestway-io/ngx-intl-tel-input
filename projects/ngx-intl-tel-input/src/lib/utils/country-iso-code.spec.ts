import * as lpn from 'google-libphonenumber';

import { CountryCode } from '../data/country-code';
import { Country } from '../model/country.model';
import { getCountryIsoCode } from './country-iso-code';

describe('getCountryIsoCode', () => {
  const countries = new CountryCode().allCountries.map(c => ({
    iso2: c[1] as string,
    dialCode: c[2] as string,
    priority: +c[3] || 0,
    areaCodes: c[4] as string[] | undefined,
  })) as Country[];

  const isoCodeOf = (phoneNumber: string, selectedIso2?: string) =>
    getCountryIsoCode(countries, lpn.PhoneNumberUtil.getInstance().parse(phoneNumber), selectedIso2);

  const complete: [string, string][] = [
    ['+79123456789', 'ru'],
    ['+77710009998', 'kz'],
    ['+262692123456', 're'],
    ['+262639012345', 'yt'],
    ['+59995181234', 'cw'],
    ['+5993181234', 'bq'],
    ['+15062345678', 'ca'],
    ['+12015550123', 'us'],
    ['+32470123456', 'be'],
  ];
  complete.forEach(([phoneNumber, iso2]) => {
    it(`finds ${iso2} for ${phoneNumber}, whatever is selected`, () => {
      expect(isoCodeOf(phoneNumber)).toBe(iso2);
      expect(isoCodeOf(phoneNumber, 'kz')).toBe(iso2);
    });
  });

  it('takes the main country by priority while the number is incomplete', () => {
    expect(isoCodeOf('+262692')).toBe('re');
    expect(isoCodeOf('+262692', 'be')).toBe('re');
  });

  it('keeps the selected country with the same dial code while the number is incomplete', () => {
    expect(isoCodeOf('+262692', 'yt')).toBe('yt');
  });

  it('takes the country of the area code over the selected one while the number is incomplete', () => {
    expect(isoCodeOf('+1506', 'us')).toBe('ca');
  });

  it('finds nothing when no country has the dial code', () => {
    expect(getCountryIsoCode([], lpn.PhoneNumberUtil.getInstance().parse('+79123456789'))).toBeUndefined();
  });
});
