import {
  Cable,
  Car,
  Cog,
  Cpu,
  Factory,
  FlaskConical,
  Hammer,
  Layers,
  Microscope,
  Settings,
  Wrench,
  Zap,
} from "lucide-react";

export const INDUSTRY_ICON_MAP = {
  Car,
  Hammer,
  Settings,
  Factory,
  Cpu,
  Zap,
  Cog,
  Microscope,
  FlaskConical,
  Layers,
  Wrench,
  Cable,
};

export const INDUSTRY_ICON_NAMES = Object.keys(INDUSTRY_ICON_MAP);

export function getIndustryIcon(name) {
  return INDUSTRY_ICON_MAP[name] || Layers;
}
