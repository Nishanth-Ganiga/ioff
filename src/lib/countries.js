// All countries (ISO 3166-1) plus football home nations & common FIFA territories.
// Flags come from flagcdn.com by lowercase code.
const CODES = `AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE US UY UZ VU VA VE VN YE ZM ZW XK HK MO PR GU AS VI KY BM AW CW SX MS TC VG AI FO GI NC PF CK MQ GP GF`.split(/\s+/);

const NAME_OVERRIDES = {
  CD: "DR Congo", CG: "Congo", CI: "Ivory Coast", KR: "South Korea", KP: "North Korea",
  MK: "North Macedonia", SZ: "Eswatini", TR: "Türkiye", CZ: "Czechia", CV: "Cape Verde",
  TL: "Timor-Leste", MM: "Myanmar", PS: "Palestine", XK: "Kosovo", TW: "Chinese Taipei",
  HK: "Hong Kong", MO: "Macau", FM: "Micronesia", VA: "Vatican City", BS: "Bahamas", GM: "Gambia",
};

const HOME_NATIONS = [
  { code: "gb-eng", name: "England" },
  { code: "gb-sct", name: "Scotland" },
  { code: "gb-wls", name: "Wales" },
  { code: "gb-nir", name: "Northern Ireland" },
];

const dn = new Intl.DisplayNames(["en"], { type: "region" });

export const COUNTRIES = [
  ...CODES.map((c) => ({ code: c.toLowerCase(), name: NAME_OVERRIDES[c] || dn.of(c) })),
  ...HOME_NATIONS,
].sort((a, b) => a.name.localeCompare(b.name));

export const getCountry = (code) => COUNTRIES.find((c) => c.code === code);
export const flagUrl = (code, w = 40) => `https://flagcdn.com/w${w}/${code}.png`;
