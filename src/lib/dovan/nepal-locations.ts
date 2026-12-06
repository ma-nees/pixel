export type MunicipalityEntry = {
  name: string;
  district: string;
  toles: string[];
};

export type ProvinceEntry = {
  name: string;
  municipalities: MunicipalityEntry[];
};

export const NEPAL_PROVINCES: ProvinceEntry[] = [
  {
    name: "Koshi Province",
    municipalities: [
      {
        name: "Biratnagar Metropolitan City",
        district: "Morang",
        toles: ["Traffic Chowk", "Bargachhi", "Tintolia", "Kanya Marg", "Rani", "Kanchanbari"],
      },
      {
        name: "Dharan Sub-Metropolitan City",
        district: "Sunsari",
        toles: ["Bhanuchowk", "Putali Line", "Chhata Chowk", "Vijayapur", "Saptakoshi Tole"],
      },
      {
        name: "Itahari Sub-Metropolitan City",
        district: "Sunsari",
        toles: ["Itahari Chowk", "Tarahara", "Khangra", "Jhumka", "Balgram"],
      },
      {
        name: "Birtamod Municipality",
        district: "Jhapa",
        toles: ["Mukti Chowk", "Bhadrapur Road", "Sanischare", "Charpane", "Garamani"],
      },
      {
        name: "Mechinagar Municipality",
        district: "Jhapa",
        toles: ["Kakarvitta", "Dhulabari", "Charali", "Bahundangi"],
      },
      {
        name: "Damak Municipality",
        district: "Jhapa",
        toles: ["Damak Chowk", "Belbari", "Surya Chowk", "Beldangi"],
      },
      {
        name: "Ilam Municipality",
        district: "Ilam",
        toles: ["Ilam Bazaar", "Chureghanti", "Narayansthan", "Biblyate"],
      },
      {
        name: "Dhankuta Municipality",
        district: "Dhankuta",
        toles: ["Tallo Kopche", "Mathillo Kopche", "Hile", "Salleri"],
      },
      {
        name: "Budhiganga Rural Municipality",
        district: "Morang",
        toles: ["Tankisinuwari", "Gachhiya", "Hathimudha", "Sisbani"],
      },
      {
        name: "Kamal Rural Municipality",
        district: "Jhapa",
        toles: ["Kerkha", "Topgachhi", "Lakhanpur", "Mangalbare"],
      },
      {
        name: "Koshi Rural Municipality",
        district: "Sunsari",
        toles: ["Laukahi", "Shripur", "Haripur", "Paschim Kusaha"],
      },
    ],
  },
  {
    name: "Madhesh Province",
    municipalities: [
      {
        name: "Birgunj Metropolitan City",
        district: "Parsa",
        toles: ["Ghantaghar", "Adarshnagar", "Maisthan", "Murli", "Powerhouse Chowk"],
      },
      {
        name: "Janakpurdham Sub-Metropolitan City",
        district: "Dhanusha",
        toles: ["Janaki Mandir", "Ramananda Chowk", "Bhanu Chowk", "Mills Area", "Kishori Nagar"],
      },
      {
        name: "Kalaiya Sub-Metropolitan City",
        district: "Bara",
        toles: ["Kalaiya Bazaar", "Bharat Chowk", "Siddheshwor", "Bishrampur"],
      },
      {
        name: "Jitpur Simara Sub-Metropolitan City",
        district: "Bara",
        toles: ["Simara Chowk", "Jitpur", "Pathlaiya", "Auraiya"],
      },
      {
        name: "Rajbiraj Municipality",
        district: "Saptari",
        toles: ["Gajendra Chowk", "Kharasani", "Thana Tol", "Bishnupur"],
      },
      {
        name: "Lahan Municipality",
        district: "Siraha",
        toles: ["Lahan Bazaar", "Hospital Chowk", "Sahid Chowk", "Padariya"],
      },
      {
        name: "Bardibas Municipality",
        district: "Mahottari",
        toles: ["Bardibas Chowk", "Gauridanda", "Kisan Nagar", "Mahendranagar"],
      },
      {
        name: "Parwanipur Rural Municipality",
        district: "Bara",
        toles: ["Parwanipur", "Lipanimal", "Buniyad", "Rampur"],
      },
      {
        name: "Lakshminiya Rural Municipality",
        district: "Dhanusha",
        toles: ["Lakshminiya", "Sapahi", "Baniniya", "Bishnupur"],
      },
      {
        name: "Bishnupur Rural Municipality",
        district: "Saptari",
        toles: ["Bishnupur", "Itahari Bishnupur", "Simraha", "Katti"],
      },
    ],
  },
  {
    name: "Bagmati Province",
    municipalities: [
      {
        name: "Kathmandu Metropolitan City",
        district: "Kathmandu",
        toles: [
          "Lazimpat",
          "Thamel",
          "Baluwatar",
          "Baneshwor",
          "Maharajgunj",
          "Kalanki",
          "Koteshwor",
          "Naxal",
          "Chabahil",
          "Boudha",
          "Swayambhu",
          "Durbarmarg",
        ],
      },
      {
        name: "Budhanilkantha Municipality",
        district: "Kathmandu",
        toles: ["Budhanilkantha", "Hattigauda", "Golfutar", "Kapan", "Chapali"],
      },
      {
        name: "Tokha Municipality",
        district: "Kathmandu",
        toles: ["Tokha", "Dhapasi", "Gongabu", "Grande", "Jhor"],
      },
      {
        name: "Kirtipur Municipality",
        district: "Kathmandu",
        toles: ["Naya Bazaar", "Panga", "Tyangla", "Baghbhairab", "Chobhar"],
      },
      {
        name: "Lalitpur Metropolitan City",
        district: "Lalitpur",
        toles: [
          "Jhamsikhel",
          "Jawalakhel",
          "Sanepa",
          "Pulchowk",
          "Kupondole",
          "Patan Durbar",
          "Satdobato",
          "Imadol",
          "Bhaisepati",
        ],
      },
      {
        name: "Mahalaxmi Municipality",
        district: "Lalitpur",
        toles: ["Imadol", "Tikathali", "Lubhu", "Siddhipur", "Lamatar"],
      },
      {
        name: "Bhaktapur Municipality",
        district: "Bhaktapur",
        toles: ["Suryabinayak", "Kamalbinayak", "Dattatreya", "Taumadhi", "Sallaghari"],
      },
      {
        name: "Madhyapur Thimi Municipality",
        district: "Bhaktapur",
        toles: ["Thimi", "Sanothimi", "Lokanthali", "Gatthaghar", "Kaushaltar"],
      },
      {
        name: "Bharatpur Metropolitan City",
        district: "Chitwan",
        toles: ["Narayangadh", "Chaubiskothi", "Hakim Chowk", "Pulchowk", "Sahid Chowk"],
      },
      {
        name: "Hetauda Sub-Metropolitan City",
        district: "Makwanpur",
        toles: ["Buddha Chowk", "Huprachaur", "Tirtha Chowk", "Chisapani", "Sanopokhara"],
      },
      {
        name: "Banepa Municipality",
        district: "Kavrepalanchok",
        toles: ["Banepa Bazaar", "Tindobato", "Chardobato", "Nala", "Sanga"],
      },
      {
        name: "Godawari Municipality",
        district: "Lalitpur",
        toles: ["Godawari", "Thaiba", "Badegaun", "Chapagaun", "Lele"],
      },
      {
        name: "Konjyosom Rural Municipality",
        district: "Lalitpur",
        toles: ["Chaughare", "Sankhu", "Dalchoki", "Nallu", "Bhardeu"],
      },
      {
        name: "Bagmati Rural Municipality",
        district: "Lalitpur",
        toles: ["Bhattedanda", "Pyutar", "Malta", "Ashrang", "Ghusel"],
      },
      {
        name: "Ichchhakamana Rural Municipality",
        district: "Chitwan",
        toles: ["Kurintar", "Mugling", "Darechok", "Chandibhanjyang", "Fislings"],
      },
      {
        name: "Indrasarowar Rural Municipality",
        district: "Makwanpur",
        toles: ["Kulekhani", "Markhu", "Fakhel", "Sisneri", "Kogate"],
      },
      {
        name: "Roshi Rural Municipality",
        district: "Kavrepalanchok",
        toles: ["Katunje Besi", "Mangaltar", "Nepalthok", "Kharpa"],
      },
    ],
  },
  {
    name: "Gandaki Province",
    municipalities: [
      {
        name: "Pokhara Metropolitan City",
        district: "Kaski",
        toles: [
          "Lakeside",
          "Mahendrapul",
          "Chipledhunga",
          "New Road",
          "Prithvi Chowk",
          "Bagar",
          "Birauta",
          "Amarsingh Chowk",
        ],
      },
      {
        name: "Vyas Municipality",
        district: "Tanahun",
        toles: ["Damauli", "Byas Gufa", "Chapaghat", "Bhadgaun"],
      },
      {
        name: "Baglung Municipality",
        district: "Baglung",
        toles: ["Baglung Bazaar", "Hatiya", "Trafik Chowk", "Kudule"],
      },
      {
        name: "Gorkha Municipality",
        district: "Gorkha",
        toles: ["Gorkha Bazaar", "Haramtari", "Tallo Durbar", "Laxmi Bazaar"],
      },
      {
        name: "Kawasoti Municipality",
        district: "Nawalpur",
        toles: ["Kawasoti", "Thakali Chowk", "Danda", "Shivamandir"],
      },
      {
        name: "Annapurna Rural Municipality",
        district: "Kaski",
        toles: ["Lumle", "Dhampus", "Ghandruk", "Nayapul", "Birethanti"],
      },
      {
        name: "Machhapuchchhre Rural Municipality",
        district: "Kaski",
        toles: ["Lahachowk", "Ghachowk", "Mardi", "Sardikhola"],
      },
      {
        name: "Rupa Rural Municipality",
        district: "Kaski",
        toles: ["Deurali", "Thumki", "Siddha", "Rupakot"],
      },
      {
        name: "Bandipur Rural Municipality",
        district: "Tanahun",
        toles: ["Bandipur Bazaar", "Dumre", "Tundikhel", "Ramkot"],
      },
    ],
  },
  {
    name: "Lumbini Province",
    municipalities: [
      {
        name: "Butwal Sub-Metropolitan City",
        district: "Rupandehi",
        toles: ["Traffic Chowk", "Milanchowk", "Golpark", "Devinagar", "Kalikanagar"],
      },
      {
        name: "Siddharthanagar Municipality",
        district: "Rupandehi",
        toles: ["Bhairahawa", "Buddha Chowk", "Bank Road", "Belhiya"],
      },
      {
        name: "Tilottama Municipality",
        district: "Rupandehi",
        toles: ["Manigram", "Drivertole", "Yogikuti", "Kotihawa"],
      },
      {
        name: "Nepalgunj Sub-Metropolitan City",
        district: "Banke",
        toles: ["Dhamboji", "Birendra Chowk", "Tribhuvan Chowk", "Ganeshpur", "Karkando"],
      },
      {
        name: "Ghorahi Sub-Metropolitan City",
        district: "Dang",
        toles: ["Tulsipur Chowk", "Sahid Gate", "Nayabazaar", "Bharatpur"],
      },
      {
        name: "Tulsipur Sub-Metropolitan City",
        district: "Dang",
        toles: ["Birendra Chowk", "BP Chowk", "Bahini Chowk", "Araniko Maidan"],
      },
      {
        name: "Tansen Municipality",
        district: "Palpa",
        toles: ["Tansen Bazaar", "Sitalpati", "Bhagawati Tole", "Bartung"],
      },
      {
        name: "Siyari Rural Municipality",
        district: "Rupandehi",
        toles: ["Chhapiya", "Dayanagar", "Harnaiya", "Mainahiya"],
      },
      {
        name: "Omsatiya Rural Municipality",
        district: "Rupandehi",
        toles: ["Thutepipal", "Padsari", "Basantapur", "Patkhauli"],
      },
      {
        name: "Baijanath Rural Municipality",
        district: "Banke",
        toles: ["Kohalpur Road", "Chisapani", "Naubasta", "Bankatwa"],
      },
      {
        name: "Rapti Rural Municipality",
        district: "Dang",
        toles: ["Bhalubang", "Sisahaniya", "Lalmatiya", "Masuriya"],
      },
    ],
  },
  {
    name: "Karnali Province",
    municipalities: [
      {
        name: "Birendranagar Municipality",
        district: "Surkhet",
        toles: ["Mangalgadhi Chowk", "Birendra Chowk", "Itram", "Kalinchowk", "Khajura"],
      },
      {
        name: "Chandannath Municipality",
        district: "Jumla",
        toles: ["Jumla Bazaar", "Khalanga", "Airfield", "Tatopani"],
      },
      {
        name: "Narayan Municipality",
        district: "Dailekh",
        toles: ["Dailekh Bazaar", "Purano Bazaar", "Naya Bazaar", "Koteshwor"],
      },
      {
        name: "Musikot Municipality",
        district: "Rukum West",
        toles: ["Khalanga", "Salle", "Serigaun", "Bagbazaar"],
      },
      {
        name: "Barahatal Rural Municipality",
        district: "Surkhet",
        toles: ["Baddichaur", "Taranga", "Kunathari", "Pokharikanda"],
      },
      {
        name: "Chaukune Rural Municipality",
        district: "Surkhet",
        toles: ["Gutu", "Bijoura", "Lagam", "Dhanaras"],
      },
      {
        name: "Tatopani Rural Municipality",
        district: "Jumla",
        toles: ["Tatopani", "Lamra", "Hanku", "Ghode Mahadev"],
      },
    ],
  },
  {
    name: "Sudurpashchim Province",
    municipalities: [
      {
        name: "Dhangadhi Sub-Metropolitan City",
        district: "Kailali",
        toles: ["Chauraha", "LN Chowk", "Hasanpur", "Campus Road", "Bora Dada"],
      },
      {
        name: "Bhimdatta Municipality",
        district: "Kanchanpur",
        toles: ["Mahendranagar", "Madan Chowk", "Galli No. 1", "Bhanu Chowk"],
      },
      {
        name: "Tikapur Municipality",
        district: "Kailali",
        toles: ["Tikapur Bazaar", "Blok A", "Jamara", "Bangau"],
      },
      {
        name: "Amargadhi Municipality",
        district: "Dadeldhura",
        toles: ["Bagbazaar", "Khalanga", "Tufandanda", "Syaule"],
      },
      {
        name: "Dipayal Silgadhi Municipality",
        district: "Doti",
        toles: ["Dipayal", "Silgadhi", "Rajpur", "Pipalla"],
      },
      {
        name: "Kailari Rural Municipality",
        district: "Kailali",
        toles: ["Hasuliya", "Pabera", "Ratanpur", "Gadariya"],
      },
      {
        name: "Janaki Rural Municipality",
        district: "Kailali",
        toles: ["Durgauli", "Pathariya", "Munuwa", "Amargadhi"],
      },
      {
        name: "Laljhadi Rural Municipality",
        district: "Kanchanpur",
        toles: ["Shankarpur", "Dekhatbhuli", "Nanda", "Baisi Bichawa"],
      },
    ],
  },
];

export function getProvinces(): string[] {
  return NEPAL_PROVINCES.map((p) => p.name);
}

export function getMunicipalitiesByProvince(province: string): string[] {
  const found = NEPAL_PROVINCES.find((p) => p.name.toLowerCase() === province.toLowerCase());
  return found ? found.municipalities.map((m) => m.name) : [];
}

export function getDistrictsByMunicipality(province: string, municipality: string): string[] {
  const foundProvince = NEPAL_PROVINCES.find(
    (p) => p.name.toLowerCase() === province.toLowerCase(),
  );
  if (!foundProvince) return [];
  const matches = foundProvince.municipalities.filter(
    (m) => m.name.toLowerCase() === municipality.toLowerCase(),
  );
  return Array.from(new Set(matches.map((m) => m.district)));
}

export function getTolesByLocation(
  province: string,
  municipality: string,
  district: string,
): string[] {
  const foundProvince = NEPAL_PROVINCES.find(
    (p) => p.name.toLowerCase() === province.toLowerCase(),
  );
  if (!foundProvince) return [];
  const foundMunicipality = foundProvince.municipalities.find(
    (m) =>
      m.name.toLowerCase() === municipality.toLowerCase() &&
      (!district || m.district.toLowerCase() === district.toLowerCase()),
  );
  return foundMunicipality ? foundMunicipality.toles : [];
}

export type ReverseGeocodeResult = {
  province: string;
  municipality: string;
  district: string;
  tole: string;
  street: string;
};

function normalizeGeoText(value?: string): string {
  return (value ?? "")
    .toLowerCase()
    .replace(
      /\b(province|metropolitan city|sub-metropolitan city|rural municipality|municipality|district)\b/g,
      "",
    )
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type NominatimAddress = {
  state?: string;
  province?: string;
  region?: string;
  city?: string;
  town?: string;
  municipality?: string;
  village?: string;
  city_district?: string;
  county?: string;
  state_district?: string;
  district?: string;
  neighbourhood?: string;
  suburb?: string;
  quarter?: string;
  hamlet?: string;
  locality?: string;
  house_number?: string;
  road?: string;
};

export function matchReverseGeocodeToNepal(address: NominatimAddress): ReverseGeocodeResult {
  const stateRaw = address.state ?? address.province ?? address.region ?? "";
  const cityRaw =
    address.city ??
    address.town ??
    address.municipality ??
    address.village ??
    address.city_district ??
    "";
  const districtRaw = address.county ?? address.state_district ?? address.district ?? "";
  const toleRaw =
    address.neighbourhood ??
    address.suburb ??
    address.quarter ??
    address.hamlet ??
    address.locality ??
    "";
  const streetParts = [address.house_number, address.road].filter(Boolean);

  const normState = normalizeGeoText(stateRaw);
  const normCity = normalizeGeoText(cityRaw);
  const normDistrict = normalizeGeoText(districtRaw);

  let matchedProvince = NEPAL_PROVINCES.find((p) => {
    const np = normalizeGeoText(p.name);
    return normState && (normState.includes(np) || np.includes(normState));
  });

  let matchedMunicipality: MunicipalityEntry | undefined;

  if (matchedProvince) {
    matchedMunicipality = matchedProvince.municipalities.find((m) => {
      const nm = normalizeGeoText(m.name);
      return normCity && (normCity.includes(nm) || nm.includes(normCity));
    });
  }

  if (!matchedMunicipality && normCity) {
    for (const prov of NEPAL_PROVINCES) {
      const found = prov.municipalities.find((m) => {
        const nm = normalizeGeoText(m.name);
        return normCity.includes(nm) || nm.includes(normCity);
      });
      if (found) {
        matchedProvince = prov;
        matchedMunicipality = found;
        break;
      }
    }
  }

  if (!matchedMunicipality && normDistrict) {
    for (const prov of NEPAL_PROVINCES) {
      const found = prov.municipalities.find((m) => {
        const nd = normalizeGeoText(m.district);
        return normDistrict.includes(nd) || nd.includes(normDistrict);
      });
      if (found) {
        matchedProvince = prov;
        matchedMunicipality = found;
        break;
      }
    }
  }

  const province = matchedProvince?.name ?? stateRaw;
  const municipality = matchedMunicipality?.name ?? cityRaw;
  const district =
    matchedMunicipality?.district ??
    (districtRaw ? districtRaw.replace(/\s*District$/i, "").trim() : "");

  const matchedTole =
    matchedMunicipality?.toles.find((t) => {
      const nt = normalizeGeoText(t);
      const nTole = normalizeGeoText(toleRaw);
      return nTole && (nTole.includes(nt) || nt.includes(nTole));
    }) ?? toleRaw;

  return {
    province,
    municipality,
    district,
    tole: matchedTole,
    street: streetParts.join(" "),
  };
}
