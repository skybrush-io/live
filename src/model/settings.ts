/**
 * @file Model objects and classes related to the settings of the app.
 */

import type { TranslateFn } from '~/i18n/types';

export enum AltitudeSummaryType {
  AMSL = 'amsl',
  AHL = 'ahl',
  AGL = 'agl',
  XYZ = 'xyz',
}

const altitudeSummaryTypeDescriptions = {
  [AltitudeSummaryType.AMSL]: 'Altitude above mean sea level',
  [AltitudeSummaryType.AHL]: 'Altitude above home level',
  [AltitudeSummaryType.AGL]: 'Altitude above ground level',
  [AltitudeSummaryType.XYZ]: 'Altitude in local coordinate system',
};

const altitudeSummaryTypeShortDescriptions = {
  [AltitudeSummaryType.AMSL]: 'AMSL',
  [AltitudeSummaryType.AHL]: 'AHL',
  [AltitudeSummaryType.AGL]: 'AGL',
  [AltitudeSummaryType.XYZ]: 'Z coordinate',
};

export const describeAltitudeSummaryType = (
  type: AltitudeSummaryType,
  { short = false } = {},
  t: TranslateFn | undefined = undefined
): string => {
  const descriptions = short
    ? altitudeSummaryTypeShortDescriptions
    : altitudeSummaryTypeDescriptions;
  const description = descriptions[type] || 'Unknown altitude type';
  const namespace = short
    ? 'altitudeSummaryType.short'
    : 'altitudeSummaryType.long';
  return t ? t(`${namespace}.${type}`, description) : description;
};

export enum CoordinateFormat {
  DEGREES = 'd',
  DEGREES_MINUTES = 'dm',
  DEGREES_MINUTES_SECONDS = 'dms',
  SIGNED_DEGREES = '-d',
  SIGNED_DEGREES_MINUTES = '-dm',
  SIGNED_DEGREES_MINUTES_SECONDS = '-dms',
}

const coordinateFormatProperties = {
  [CoordinateFormat.DEGREES]: {
    description: 'Decimal degrees',
    maxLength: 26,
  },
  [CoordinateFormat.DEGREES_MINUTES]: {
    description: 'Degrees and minutes',
    maxLength: 26,
  },
  [CoordinateFormat.DEGREES_MINUTES_SECONDS]: {
    description: 'Degrees, minutes and seconds',
    maxLength: 30,
  },
  [CoordinateFormat.SIGNED_DEGREES]: {
    description: 'Decimal degrees (signed)',
    maxLength: 26,
  },
  [CoordinateFormat.SIGNED_DEGREES_MINUTES]: {
    description: 'Degrees and minutes (signed)',
    maxLength: 26,
  },
  [CoordinateFormat.SIGNED_DEGREES_MINUTES_SECONDS]: {
    description: 'Degrees, minutes and seconds (signed)',
    maxLength: 30,
  },
};

export const describeCoordinateFormat = (
  format: CoordinateFormat,
  t: TranslateFn | undefined = undefined
): string => {
  const properties = coordinateFormatProperties[format];
  const description = properties?.description ?? 'Unknown format';
  return t ? t(`coordinateFormat.${format}`, description) : description;
};

export const getCoordinateFormatMaxLength = (
  format: CoordinateFormat
): number => {
  const properties = coordinateFormatProperties[format];
  return properties?.maxLength ?? 30;
};

export enum BatteryDisplayStyle {
  VOLTAGE = 'voltage',
  PERCENTAGE = 'percentage',
  FORCED_PERCENTAGE = 'forcedPercentage',
}

const batteryDisplayStyleDescriptions = {
  [BatteryDisplayStyle.VOLTAGE]: 'Prefer voltage',
  [BatteryDisplayStyle.PERCENTAGE]:
    'Prefer percentage and show voltage if unknown',
  [BatteryDisplayStyle.FORCED_PERCENTAGE]:
    'Prefer percentage and estimate it from voltage if needed',
};

export const describeBatteryDisplayStyle = (
  style: BatteryDisplayStyle,
  t: TranslateFn | undefined = undefined
): string => {
  const description = batteryDisplayStyleDescriptions[style] || 'Unknown style';
  return t ? t(`batteryDisplayStyle.${style}`, description) : description;
};

/**
 * Enum that describes when we will be asking for user confirmation before
 * performing certain UAV operations.
 */
export enum UAVOperationConfirmationStyle {
  NEVER = 'never',
  ONLY_MULTIPLE = 'onlyMultiple',
  ALWAYS = 'always',
}

const uavOperationConfirmationStyleDescriptions = {
  [UAVOperationConfirmationStyle.NEVER]: 'Never ask for confirmation',
  [UAVOperationConfirmationStyle.ONLY_MULTIPLE]:
    'Confirm when the operation may affect multiple UAVs',
  [UAVOperationConfirmationStyle.ALWAYS]: 'Always ask for confirmation',
};

export const describeUAVOperationConfirmationStyle = (
  style: UAVOperationConfirmationStyle,
  t: TranslateFn | undefined = undefined
): string => {
  const description =
    uavOperationConfirmationStyleDescriptions[style] || 'Unknown style';
  return t
    ? t(`uavOperationConfirmationStyle.${style}`, description)
    : description;
};
