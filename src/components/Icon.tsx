import type { IconType } from "react-icons";
import {
  HiArrowLeft,
  HiArrowRight,
  HiArrowUpRight,
  HiEnvelope,
  HiMagnifyingGlass,
  HiMoon,
  HiSun,
  HiXMark,
  HiAcademicCap,
} from "react-icons/hi2";
import {
  FaFacebook,
  FaGithub,
  FaGoogleScholar,
  FaLinkedin,
  FaOrcid,
  FaXTwitter,
} from "react-icons/fa6";

const icons: Record<string, IconType> = {
  arrowLeft: HiArrowLeft,
  arrowRight: HiArrowRight,
  arrowUpRight: HiArrowUpRight,
  close: HiXMark,
  email: HiEnvelope,
  facebook: FaFacebook,
  github: FaGithub,
  home: HiAcademicCap,
  linkedin: FaLinkedin,
  moon: HiMoon,
  orcid: FaOrcid,
  scholar: FaGoogleScholar,
  search: HiMagnifyingGlass,
  sun: HiSun,
  x: FaXTwitter,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const Glyph = icons[name];
  return Glyph ? <Glyph aria-hidden className={className} /> : null;
}
