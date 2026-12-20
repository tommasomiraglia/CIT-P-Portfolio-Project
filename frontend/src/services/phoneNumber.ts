// The phone number on the Register page: a country calling code plus the number.
// The backend accepts up to 30 characters of digits, spaces, "+", "-", "(" and ")"
// (docs/api-design.md 4.5); these checks are stricter, so a mistake is caught before sending.

export type Country = {
  // ISO 3166 two-letter code, for example "DK"
  iso: string
  name: string
  // The calling code without "+", for example "45"
  code: string
}

// ISO code and calling code (ITU E.164). Countries that share a code, such as the
// United States and Canada (+1), are listed separately so each can be found by name.
const CALLING_CODES = `AF 93,AL 355,DZ 213,AS 1684,AD 376,AO 244,AI 1264,AG 1268,AR 54,AM 374,AW 297,
AU 61,AT 43,AZ 994,BS 1242,BH 973,BD 880,BB 1246,BY 375,BE 32,BZ 501,BJ 229,BM 1441,BT 975,
BO 591,BA 387,BW 267,BR 55,BN 673,BG 359,BF 226,BI 257,KH 855,CM 237,CA 1,CV 238,KY 1345,
CF 236,TD 235,CL 56,CN 86,CO 57,KM 269,CG 242,CD 243,CK 682,CR 506,CI 225,HR 385,CU 53,
CW 599,CY 357,CZ 420,DK 45,DJ 253,DM 1767,DO 1809,EC 593,EG 20,SV 503,GQ 240,ER 291,EE 372,
SZ 268,ET 251,FO 298,FJ 679,FI 358,FR 33,GF 594,PF 689,GA 241,GM 220,GE 995,DE 49,GH 233,
GI 350,GR 30,GL 299,GD 1473,GP 590,GU 1671,GT 502,GN 224,GW 245,GY 592,HT 509,HN 504,HK 852,
HU 36,IS 354,IN 91,ID 62,IR 98,IQ 964,IE 353,IL 972,IT 39,JM 1876,JP 81,JO 962,KZ 7,KE 254,
KI 686,XK 383,KW 965,KG 996,LA 856,LV 371,LB 961,LS 266,LR 231,LY 218,LI 423,LT 370,LU 352,
MO 853,MG 261,MW 265,MY 60,MV 960,ML 223,MT 356,MH 692,MQ 596,MR 222,MU 230,MX 52,FM 691,
MD 373,MC 377,MN 976,ME 382,MS 1664,MA 212,MZ 258,MM 95,NA 264,NR 674,NP 977,NL 31,NC 687,
NZ 64,NI 505,NE 227,NG 234,KP 850,MK 389,NO 47,OM 968,PK 92,PW 680,PS 970,PA 507,PG 675,
PY 595,PE 51,PH 63,PL 48,PT 351,PR 1787,QA 974,RE 262,RO 40,RU 7,RW 250,KN 1869,LC 1758,
VC 1784,WS 685,SM 378,ST 239,SA 966,SN 221,RS 381,SC 248,SL 232,SG 65,SK 421,SI 386,SB 677,
SO 252,ZA 27,KR 82,SS 211,ES 34,LK 94,SD 249,SR 597,SE 46,CH 41,SY 963,TW 886,TJ 992,TZ 255,
TH 66,TL 670,TG 228,TO 676,TT 1868,TN 216,TR 90,TM 993,TC 1649,TV 688,UG 256,UA 380,AE 971,
GB 44,US 1,UY 598,UZ 998,VU 678,VA 39,VE 58,VN 84,VG 1284,VI 1340,YE 967,ZM 260,ZW 263`

// Country names in English from the browser, so they need no translation table here
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

export const COUNTRIES: readonly Country[] = CALLING_CODES.split(',')
  .map((entry) => entry.trim().split(' '))
  .map(([iso = '', code = '']) => ({ iso, code, name: regionNames.of(iso) ?? iso }))
  .sort((a, b) => a.name.localeCompare(b.name))

export const DEFAULT_COUNTRY = 'DK'

export function findCountry(iso: string): Country | undefined {
  return COUNTRIES.find((country) => country.iso === iso)
}

// Matches a country by name ("den"), ISO code ("dk") or calling code ("45" or "+45")
export function matchesCountry(country: Country, query: string): boolean {
  const q = query.trim().toLowerCase().replace(/^\+/, '')
  if (q === '') return true
  return (
    country.name.toLowerCase().includes(q) ||
    country.iso.toLowerCase() === q ||
    country.code.startsWith(q)
  )
}

// E.164: at most 15 digits, country code included. Fewer than 4 digits is no phone number
const MIN_DIGITS = 4
const MAX_DIGITS = 15
// The backend's limit on the whole stored text
const MAX_LENGTH = 30
const ALLOWED = /^[0-9 ()-]+$/

export type PhoneResult =
  | { ok: true; value: string | null }
  | { ok: false; error: string }

// Turns the picked country and the typed number into the text the API stores, for example
// "+45 12 34 56 78". An empty number means "no phone number" (null). A number that
// starts with "+" is taken as a full international number and the picker is ignored.
export function buildPhoneNumber(countryIso: string, input: string): PhoneResult {
  const typed = input.trim().replace(/\s+/g, ' ')
  if (typed === '') return { ok: true, value: null }

  const international = typed.startsWith('+')
  const number = international ? typed.slice(1).trim() : typed
  if (!ALLOWED.test(number)) {
    return { ok: false, error: 'Use only digits, spaces, brackets and dashes.' }
  }

  const country = findCountry(countryIso)
  const code = international ? '' : (country?.code ?? '')
  const digits = (code + number).replace(/\D/g, '').length
  if (number.replace(/\D/g, '').length < MIN_DIGITS) {
    return { ok: false, error: 'This number is too short.' }
  }
  if (digits > MAX_DIGITS) {
    return { ok: false, error: `A phone number has at most ${MAX_DIGITS} digits, country code included.` }
  }

  const value = international ? `+${number}` : `+${code} ${number}`
  if (value.length > MAX_LENGTH) {
    return { ok: false, error: `The number can be at most ${MAX_LENGTH} characters long.` }
  }
  return { ok: true, value }
}
