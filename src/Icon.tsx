import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faAddressBook,
  faArrowDown,
  faArrowLeft,
  faArrowRight,
  faArrowUp,
  faArrowUpRightFromSquare,
  faBars,
  faBuilding,
  faCheck,
  faChevronDown,
  faChevronRight,
  faCircle,
  faCircleInfo,
  faCircleQuestion,
  faClipboardList,
  faDatabase,
  faDownload,
  faFileLines,
  faFingerprint,
  faGear,
  faGlobe,
  faHouse,
  faLayerGroup,
  faMagnifyingGlass,
  faPlus,
  faRotateLeft,
  faShieldHalved,
  faStar,
  faTrafficLight,
  faUpload,
  faUsers,
  faXmark
} from "@fortawesome/free-solid-svg-icons";
import { faDiscord } from "@fortawesome/free-brands-svg-icons";

const iconDefinitions: Record<string, IconDefinition> = {
  addressBook: faAddressBook,
  application: faFileLines,
  arrowDown: faArrowDown,
  arrowLeft: faArrowLeft,
  arrowRight: faArrowRight,
  arrowUp: faArrowUp,
  arrowUpRight: faArrowUpRightFromSquare,
  bars: faBars,
  building: faBuilding,
  check: faCheck,
  chevronDown: faChevronDown,
  chevronRight: faChevronRight,
  circle: faCircle,
  close: faXmark,
  database: faDatabase,
  discord: faDiscord,
  download: faDownload,
  gear: faGear,
  globe: faGlobe,
  home: faHouse,
  info: faCircleInfo,
  investigation: faFingerprint,
  layers: faLayerGroup,
  personnel: faUsers,
  plus: faPlus,
  question: faCircleQuestion,
  reset: faRotateLeft,
  search: faMagnifyingGlass,
  services: faClipboardList,
  shield: faShieldHalved,
  sparkles: faStar,
  star: faStar,
  traffic: faTrafficLight,
  upload: faUpload
};

const legacyNames: Record<string, string> = {
  "\u25c7": "shield",
  "\u25ce": "investigation",
  "\u25b3": "traffic"
};

export type IconName = keyof typeof iconDefinitions;

export default function Icon({
  name,
  className,
  title
}: {
  name: string;
  className?: string;
  title?: string;
}) {
  const icon = iconDefinitions[legacyNames[name] ?? name] ?? iconDefinitions.question;
  return <FontAwesomeIcon icon={icon} className={className} title={title} aria-hidden={title ? undefined : true} />;
}
