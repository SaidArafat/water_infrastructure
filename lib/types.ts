/**
 * Property shapes for the 7 layers published under the `infrastrucure_master`
 * GeoServer workspace. These mirror the real WFS output (GeoJSON), field for
 * field — including the source system's occasional inconsistent casing/typos
 * (e.g. "تناضج عكسي" vs "تناضح عكسي") so aggregation code can normalize
 * deliberately rather than silently.
 */

export type ExeStat = 1 | 2 | 3; // 1 executed · 2 under execution · 3 planned/study
export type OpStat = 1 | 2; // 1 operating · 2 not operating

export interface DesalinationPlantProps {
  DPlnt_ID: string;
  DPlntCode: string;
  DPlnt_Nm_a: string;
  DPlnt_Nm_e: string;
  Gov_ID: string;
  GovName: string;
  Reg_ID: string;
  RegName_ar: string;
  RegName_en: string;
  owner_ar: string;
  owner_en: string;
  Raw_Wa_Src: number;
  D_Des_Cap: number;
  D_Op_Cap: number;
  Exe_Stat: ExeStat;
  OP_Stat: OpStat;
  Com_Date: string | null;
  Decom_Date: string | null;
  Desal_Tech: string;
  Units_No: number;
  dataSource: string;
  dataOwner: string;
}

export interface PurificationPlantProps {
  Plnt_ID: string;
  PlntCode: string;
  Plnt_Nm_ar: string;
  Plnt_Nm_en: string;
  Gov_ID: string;
  GovName: string;
  Reg_ID: string;
  RegName_ar: string;
  RegName_en: string;
  owner_ar: string;
  owner_en: string;
  Raw_Wa_Src: number;
  D_Des_Cap: number;
  D_Exp_Cap: number;
  D_Op_Cap: number;
  Exe_Stat: ExeStat;
  OP_Stat: OpStat;
  Com_Date: string | null;
  Decom_Date: string | null;
  Pu_Tech: string;
  dataSource: string;
  dataOwner: string;
}

export interface PumpingStationProps {
  PS_ID: string;
  PSCode: string;
  PS_Nm_ar: string;
  PS_Nm_en: string;
  Gov_ID: string;
  GovName: string;
  Reg_ID: string;
  RegName_ar: string;
  RegName_en: string;
  owner_ar: string | null;
  owner_en: string | null;
  Supply_SRC: string;
  Supply_Dst: string;
  Exe_Stat: ExeStat;
  OP_Stat: OpStat;
  Wat_Src: string;
  WTS: string | null;
  PS_Cap: number;
  NofPumps: number;
  PS_Cap_75: number;
  dataSource: string | null;
  dataOwner: string | null;
}

export interface ReservoirProps {
  TK_ID: string;
  TKCode: string;
  TK_Nm_ar: string;
  TK_Nm_en: string;
  MarkazName: string;
  Gov_ID: string;
  GovName: string;
  Reg_ID: string;
  RegName_ar: string;
  RegName_en: string;
  owner_ar: string;
  owner_en: string;
  TK_Class: number; // 1 = strategic, 3 = operational (produced water)
  Exe_Stat: ExeStat;
  OP_Stat: OpStat;
  Cap_m3_Ex: number;
  To_Cap_P75: number;
  Unit_No: number;
  dataSource: string;
  dataOwner: string;
}

export interface FieldWellProps {
  الرقم: number;
  المنط: string; // region
  المحا: string; // governorate
  المرك: string; // center
  الموق: string; // location
  اسم_و: string; // well name
  تصنيف: string; // classification: بئر إنتاجي | بئر حقل مياه
  الحال: string; // status: تعمل | لاتعمل
  التكو: string | null; // aquifer formation
  العمق: number; // depth
  اسم_م: string | null; // operator company
  GlobalID: string;
}

export interface WellObservationProps {
  WELL_CODE: string;
  OLD_CODE: string;
  HEIGHT: number;
  DEPTH: number;
  AQUIFER: string;
  WELL_TYPE: string;
  OP_TYPE: string;
  STATUS: string;
  REGION: string;
  GOVERNORAT: string;
  LOCATION: string;
  START_DATE: string;
  GlobalID: string;
}

export interface PipelineProps {
  PL_ID: string;
  PLCode: string;
  PL_Nm_ar: string;
  PL_Nm_en: string;
  Gov_ID: string;
  GovName: string;
  Reg_ID: string;
  RegName_ar: string;
  RegName_en: string;
  owner_ar: string;
  owner_en: string;
  Dia_mm: number;
  length_m: number;
  D_Des_Cap: number;
  Exe_Stat: ExeStat;
  OP_Stat: OpStat;
  Wat_Src: string;
  WTS: string;
  Shape_Leng: number;
}

export type LayerKey =
  | "desalination"
  | "purification"
  | "pumping"
  | "reservoirs"
  | "wells"
  | "observation"
  | "pipelines";
