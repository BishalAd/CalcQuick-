export type UnitCategoryKey = 'length' | 'weight' | 'temperature' | 'data' | 'area' | 'volume' | 'speed' | 'time';

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (b: number) => number;
}

export const UNIT_CATEGORIES: Record<UnitCategoryKey, { label: string; units: UnitDefinition[] }> = {
  length: {
    label: 'Length',
    units: [
      { id: 'm', label: 'Meter', symbol: 'm', toBase: (v) => v, fromBase: (b) => b },
      { id: 'km', label: 'Kilometer', symbol: 'km', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'cm', label: 'Centimeter', symbol: 'cm', toBase: (v) => v / 100, fromBase: (b) => b * 100 },
      { id: 'mm', label: 'Millimeter', symbol: 'mm', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
      { id: 'mi', label: 'Mile', symbol: 'mi', toBase: (v) => v * 1609.344, fromBase: (b) => b / 1609.344 },
      { id: 'yd', label: 'Yard', symbol: 'yd', toBase: (v) => v * 0.9144, fromBase: (b) => b / 0.9144 },
      { id: 'ft', label: 'Foot', symbol: 'ft', toBase: (v) => v * 0.3048, fromBase: (b) => b / 0.3048 },
      { id: 'in', label: 'Inch', symbol: 'in', toBase: (v) => v * 0.0254, fromBase: (b) => b / 0.0254 },
      { id: 'nmi', label: 'Nautical Mile', symbol: 'nmi', toBase: (v) => v * 1852, fromBase: (b) => b / 1852 },
    ],
  },
  weight: {
    label: 'Weight & Mass',
    units: [
      { id: 'kg', label: 'Kilogram', symbol: 'kg', toBase: (v) => v, fromBase: (b) => b },
      { id: 'g', label: 'Gram', symbol: 'g', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
      { id: 'mg', label: 'Milligram', symbol: 'mg', toBase: (v) => v / 1e6, fromBase: (b) => b * 1e6 },
      { id: 't', label: 'Metric Ton', symbol: 't', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'lb', label: 'Pound', symbol: 'lb', toBase: (v) => v * 0.45359237, fromBase: (b) => b / 0.45359237 },
      { id: 'oz', label: 'Ounce', symbol: 'oz', toBase: (v) => v * 0.028349523125, fromBase: (b) => b / 0.028349523125 },
      { id: 'st', label: 'Stone', symbol: 'st', toBase: (v) => v * 6.35029318, fromBase: (b) => b / 6.35029318 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (b) => b },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: (v) => (v - 32) * (5 / 9), fromBase: (b) => b * (9 / 5) + 32 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (b) => b + 273.15 },
    ],
  },
  data: {
    label: 'Data Storage',
    units: [
      { id: 'B', label: 'Byte', symbol: 'B', toBase: (v) => v, fromBase: (b) => b },
      { id: 'KB', label: 'Kilobyte (1000)', symbol: 'KB', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'MB', label: 'Megabyte (1000²)', symbol: 'MB', toBase: (v) => v * 1e6, fromBase: (b) => b / 1e6 },
      { id: 'GB', label: 'Gigabyte (1000³)', symbol: 'GB', toBase: (v) => v * 1e9, fromBase: (b) => b / 1e9 },
      { id: 'TB', label: 'Terabyte (1000⁴)', symbol: 'TB', toBase: (v) => v * 1e12, fromBase: (b) => b / 1e12 },
      { id: 'KiB', label: 'Kibibyte (1024)', symbol: 'KiB', toBase: (v) => v * 1024, fromBase: (b) => b / 1024 },
      { id: 'MiB', label: 'Mebibyte (1024²)', symbol: 'MiB', toBase: (v) => v * 1048576, fromBase: (b) => b / 1048576 },
      { id: 'GiB', label: 'Gibibyte (1024³)', symbol: 'GiB', toBase: (v) => v * 1073741824, fromBase: (b) => b / 1073741824 },
      { id: 'bit', label: 'Bit', symbol: 'b', toBase: (v) => v / 8, fromBase: (b) => b * 8 },
    ],
  },
  area: {
    label: 'Area',
    units: [
      { id: 'sqm', label: 'Square Meter', symbol: 'm²', toBase: (v) => v, fromBase: (b) => b },
      { id: 'sqkm', label: 'Square Kilometer', symbol: 'km²', toBase: (v) => v * 1e6, fromBase: (b) => b / 1e6 },
      { id: 'sqft', label: 'Square Foot', symbol: 'ft²', toBase: (v) => v * 0.09290304, fromBase: (b) => b / 0.09290304 },
      { id: 'acre', label: 'Acre', symbol: 'ac', toBase: (v) => v * 4046.8564224, fromBase: (b) => b / 4046.8564224 },
      { id: 'ha', label: 'Hectare', symbol: 'ha', toBase: (v) => v * 10000, fromBase: (b) => b / 10000 },
    ],
  },
  volume: {
    label: 'Volume',
    units: [
      { id: 'l', label: 'Liter', symbol: 'L', toBase: (v) => v, fromBase: (b) => b },
      { id: 'ml', label: 'Milliliter', symbol: 'mL', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
      { id: 'gal', label: 'US Gallon', symbol: 'gal', toBase: (v) => v * 3.785411784, fromBase: (b) => b / 3.785411784 },
      { id: 'cup', label: 'US Cup', symbol: 'cup', toBase: (v) => v * 0.2365882365, fromBase: (b) => b / 0.2365882365 },
      { id: 'floz', label: 'US Fluid Ounce', symbol: 'fl oz', toBase: (v) => v * 0.0295735295625, fromBase: (b) => b / 0.0295735295625 },
    ],
  },
  speed: {
    label: 'Speed',
    units: [
      { id: 'mps', label: 'Meters / sec', symbol: 'm/s', toBase: (v) => v, fromBase: (b) => b },
      { id: 'kph', label: 'Kilometers / hour', symbol: 'km/h', toBase: (v) => v / 3.6, fromBase: (b) => b * 3.6 },
      { id: 'mph', label: 'Miles / hour', symbol: 'mph', toBase: (v) => v * 0.44704, fromBase: (b) => b / 0.44704 },
      { id: 'kn', label: 'Knot', symbol: 'kn', toBase: (v) => v * 0.514444, fromBase: (b) => b / 0.514444 },
    ],
  },
  time: {
    label: 'Time',
    units: [
      { id: 's', label: 'Second', symbol: 's', toBase: (v) => v, fromBase: (b) => b },
      { id: 'min', label: 'Minute', symbol: 'min', toBase: (v) => v * 60, fromBase: (b) => b / 60 },
      { id: 'h', label: 'Hour', symbol: 'h', toBase: (v) => v * 3600, fromBase: (b) => b / 3600 },
      { id: 'd', label: 'Day', symbol: 'd', toBase: (v) => v * 86400, fromBase: (b) => b / 86400 },
      { id: 'wk', label: 'Week', symbol: 'wk', toBase: (v) => v * 604800, fromBase: (b) => b / 604800 },
    ],
  },
};

export function convertUnit(category: UnitCategoryKey, value: number, fromId: string, toId: string): number | null {
  if (!Number.isFinite(value)) return null;
  const group = UNIT_CATEGORIES[category];
  if (!group) return null;
  const fromUnit = group.units.find((u) => u.id === fromId);
  const toUnit = group.units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) return null;
  const base = fromUnit.toBase(value);
  const res = toUnit.fromBase(base);
  if (!Number.isFinite(base) || !Number.isFinite(res)) return null;
  return Number(res.toPrecision(12));
}
