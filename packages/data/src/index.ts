// packages/data/src/index.ts

// 1. Import the raw JSON content using ES module syntax.
import wfaRaw from './zscore-wfa.json';

// --- Type Definitions ---

/**
 * Interface representing a single Z-score growth reference point as found in the raw JSON (all strings).
 */
export interface RawZScoreRecord {
  Day: string;
  L: string;
  M: string;
  S: string;
  SD4neg: string; // -4 SD
  SD3neg: string; // -3 SD
  SD2neg: string; // -2 SD
  SD1neg: string; // -1 SD
  SD0: string; // 0 SD (Median)
  SD1: string; // +1 SD
  SD2: string; // +2 SD
  SD3: string; // +3 SD
  SD4: string; // +4 SD
}

/**
 * Interface representing a Z-score growth reference point ready for use (metrics are numbers).
 */
export interface TransformedZScoreRecord {
  /** Age in days (parsed to number) */
  Day: number;

  /** Lambda (L) parameter (number) */
  L: number;

  /** Median (M) parameter (Weight in kg, equal to SD0) (number) */
  M: number;

  /** Coefficient of Variation (S) parameter (number) */
  S: number;

  // Z-score curves (Weight in kg) (numbers)
  SD4neg: number;
  SD3neg: number;
  SD2neg: number;
  SD1neg: number;
  SD0: number;
  SD1: number;
  SD2: number;
  SD3: number;
  SD4: number;
}

/**
 * Interface representing the Z-score data split by gender, after transformation.
 */
export interface WeightForAgeData {
  MALE: TransformedZScoreRecord[];
  FEMALE: TransformedZScoreRecord[];
}

// Interface for the root JSON structure
interface RawZScoreData {
  wfa: {
    MALE: RawZScoreRecord[];
    FEMALE: RawZScoreRecord[];
  };
}

// --- Transformation Logic ---

/**
 * Converts a single raw ZScoreRecord (strings) into a TransformedZScoreRecord (numbers).
 * @param record The raw record from the JSON file.
 * @returns The transformed record.
 */
const transformRecord = (record: RawZScoreRecord): TransformedZScoreRecord => ({
  Day: Number.parseFloat(record.Day),
  L: Number.parseFloat(record.L),
  M: Number.parseFloat(record.M),
  S: Number.parseFloat(record.S),
  SD4neg: Number.parseFloat(record.SD4neg),
  SD3neg: Number.parseFloat(record.SD3neg),
  SD2neg: Number.parseFloat(record.SD2neg),
  SD1neg: Number.parseFloat(record.SD1neg),
  SD0: Number.parseFloat(record.SD0),
  SD1: Number.parseFloat(record.SD1),
  SD2: Number.parseFloat(record.SD2),
  SD3: Number.parseFloat(record.SD3),
  SD4: Number.parseFloat(record.SD4),
});

/**
 * Transforms all MALE and FEMALE Z-score records from strings to numbers.
 * @param rawData The raw data object.
 * @returns The transformed data object.
 */
const transformData = (rawData: RawZScoreData['wfa']): WeightForAgeData => ({
  MALE: rawData.MALE.map(transformRecord),
  FEMALE: rawData.FEMALE.map(transformRecord),
});

// --- Data Export ---

// Destructure and cast the raw import to the defined structure
const { wfa } = wfaRaw as RawZScoreData;

/**
 * The complete Weight-for-Age (WFA) Z-score reference data.
 * Contains MALE and FEMALE arrays of ZScoreRecord objects with all metrics as numbers.
 * This is the definitive source for plotting the growth curves.
 */
export const wfaData: WeightForAgeData = transformData(wfa);

/**
 * A helper constant for the maximum age in days covered by the WFA data.
 * This can be used for chart axis limits or data validation.
 */
export const WFA_MAX_DAYS: number | undefined =
  wfaData.MALE.length > 0 ? wfaData.MALE.at(-1)?.Day : 0;
