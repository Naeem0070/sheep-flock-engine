import { Farm, BarnWithPens, FarmSummary } from "@/types/farm";
import { Breed, Batch, Animal } from "@/types/livestock";

export const mockFarm: Farm = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "المزرعة الرئيسية",
  code: "FRM-01",
  commercial_reg_no: "",
  vat_number: "",
  location_name: "المملكة العربية السعودية",
  latitude: 24.7136,
  longitude: 46.6753,
  total_area_hectares: 0,
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

// Clean Production State - 0 Mock Barns (Can be added dynamically or from database)
export const mockBarns: BarnWithPens[] = [];

export const mockSummary: FarmSummary = {
  farm: mockFarm,
  barn_count: 0,
  pen_count: 0,
  total_capacity: 0,
  total_occupancy: 0,
  occupancy_rate: 0,
};

// Standard Reference Taxonomy for Sheep Breeds
export const mockBreeds: Breed[] = [
  {
    id: "br-naemi-01",
    code: "NAEEMI",
    name_ar: "نعيمي بلدي (عواسي محلي)",
    name_en: "Naeemi / Awassi",
    origin_country: "SA",
    avg_birth_weight: 4.2,
    avg_weaning_weight: 24.5,
    avg_mature_weight_ram: 90,
    avg_mature_weight_ewe: 60,
    twinning_rate_pct: 12.0,
    estrus_cycle_days: 17,
    gestation_days: 152,
    description: "سلالة محلية ذات قدرة عالية على تحمل الظروف الصحراوية وإنتاج لحم وصوف عالي القيمة.",
  },
  {
    id: "br-najdi-02",
    code: "NAJDI",
    name_ar: "نجدي أصيل",
    name_en: "Najdi",
    origin_country: "SA",
    avg_birth_weight: 4.5,
    avg_weaning_weight: 26.0,
    avg_mature_weight_ram: 95,
    avg_mature_weight_ewe: 65,
    twinning_rate_pct: 10.0,
    estrus_cycle_days: 17,
    gestation_days: 150,
    description: "سلالة نجدية تمتاز بالهامة الفارهة والصوف الحريري الأسود والأطراف البيضاء وقيمة سوقية ممتازة.",
  },
  {
    id: "br-harri-03",
    code: "HARRI",
    name_ar: "حري حجازي",
    name_en: "Harri",
    origin_country: "SA",
    avg_birth_weight: 3.5,
    avg_weaning_weight: 20.0,
    avg_mature_weight_ram: 75,
    avg_mature_weight_ewe: 50,
    twinning_rate_pct: 25.0,
    estrus_cycle_days: 17,
    gestation_days: 149,
    description: "سلالة حري تمتاز بارتفاع معدلات التوائم وسرعة الدخول في دورة الشبق على مدار العام.",
  },
  {
    id: "br-assaf-04",
    code: "ASSAF",
    name_ar: "عساف هجين (ألماني x عواسي)",
    name_en: "Assaf",
    origin_country: "IL/ES",
    avg_birth_weight: 4.8,
    avg_weaning_weight: 28.0,
    avg_mature_weight_ram: 110,
    avg_mature_weight_ewe: 78,
    twinning_rate_pct: 35.0,
    estrus_cycle_days: 17,
    gestation_days: 150,
    description: "سلالة إنتاج حليب ولحم فائقة الكفاءة بمعدلات نمو يومي تتجاوز 350-400 غرام/يوم.",
  },
];

// Clean Production State - 0 Mock Batches
export const mockBatches: Batch[] = [];

// Clean Production State - 0 Mock Animals
export const mockAnimals: Animal[] = [];
