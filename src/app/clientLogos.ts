/**
 * Client logos, cut from the printed "Our esteemed clients" flyer (SNSS Global Services).
 * `wide` logos are wordmarks rather than round badges, so they get a wider coin.
 * Replace any file in src/assets/clients/ with the organisation's original artwork when available —
 * keep the same file name and nothing else needs to change.
 */
import westernNaval from "../assets/clients/western-naval-command.webp";
import armedForces from "../assets/clients/armed-forces.webp";
import coastGuard from "../assets/clients/indian-coast-guard.webp";
import npcil from "../assets/clients/npcil.webp";
import mumbaiPort from "../assets/clients/mumbai-port-authority.webp";
import lic from "../assets/clients/lic.webp";
import sbi from "../assets/clients/sbi.webp";
import unidentified from "../assets/clients/unidentified-emblem.webp";
import csir from "../assets/clients/csir.webp";
import dmart from "../assets/clients/dmart.webp";
import flyjac from "../assets/clients/flyjac.webp";
import malabar from "../assets/clients/malabar-hill-club.webp";
import oberoi from "../assets/clients/oberoi-realty.webp";
import datamatics from "../assets/clients/datamatics.webp";
import bennett from "../assets/clients/bennett-coleman.webp";
import ananta from "../assets/clients/ananta-landwise.webp";
import embio from "../assets/clients/embio.webp";
import idbi from "../assets/clients/idbi-bank.webp";
import sai from "../assets/clients/sai.webp";
import epfo from "../assets/clients/epfo.webp";
import newIndia from "../assets/clients/new-india-assurance.webp";
import sebi from "../assets/clients/sebi.webp";
import saintGobain from "../assets/clients/saint-gobain.webp";

export type ClientSector = "Defence" | "Government & PSU" | "Banking & Finance" | "Corporate";

export type ClientLogo = { name: string; short: string; sector: ClientSector; src: string; wide?: boolean };

export const CLIENT_SECTORS: ClientSector[] = ["Defence", "Government & PSU", "Banking & Finance", "Corporate"];

export const CLIENT_LOGOS: ClientLogo[] = [
  { name: "Western Naval Command, Indian Navy", short: "Western Naval Command", sector: "Defence", src: westernNaval },
  { name: "Indian Armed Forces", short: "Indian Armed Forces", sector: "Defence", src: armedForces },
  { name: "Indian Coast Guard", short: "Indian Coast Guard", sector: "Defence", src: coastGuard },
  { name: "Nuclear Power Corporation of India (NPCIL)", short: "NPCIL", sector: "Government & PSU", src: npcil },
  { name: "Mumbai Port Authority", short: "Mumbai Port Authority", sector: "Government & PSU", src: mumbaiPort },
  { name: "Life Insurance Corporation of India", short: "LIC", sector: "Banking & Finance", src: lic },
  { name: "State Bank of India", short: "SBI", sector: "Banking & Finance", src: sbi },
  { name: "Securities and Exchange Board of India", short: "SEBI", sector: "Banking & Finance", src: sebi, wide: true },
  { name: "Council of Scientific & Industrial Research (CSIR)", short: "CSIR", sector: "Government & PSU", src: csir },
  { name: "Employees' Provident Fund Organisation", short: "EPFO", sector: "Government & PSU", src: epfo },
  { name: "Sports Authority of India", short: "SAI", sector: "Government & PSU", src: sai },
  { name: "The New India Assurance Co. Ltd.", short: "New India Assurance", sector: "Banking & Finance", src: newIndia },
  { name: "IDBI Bank", short: "IDBI Bank", sector: "Banking & Finance", src: idbi },
  { name: "DMart (Avenue Supermarts)", short: "DMart", sector: "Corporate", src: dmart },
  { name: "Saint-Gobain", short: "Saint-Gobain", sector: "Corporate", src: saintGobain, wide: true },
  { name: "Oberoi Realty", short: "Oberoi Realty", sector: "Corporate", src: oberoi },
  { name: "Bennett, Coleman & Co. Ltd.", short: "Bennett, Coleman & Co.", sector: "Corporate", src: bennett },
  { name: "Datamatics", short: "Datamatics", sector: "Corporate", src: datamatics },
  { name: "The Malabar Hill Club", short: "Malabar Hill Club", sector: "Corporate", src: malabar },
  { name: "Flyjac Logistics", short: "Flyjac", sector: "Corporate", src: flyjac },
  { name: "Ananta Landwise Pvt. Ltd.", short: "Ananta Landwise", sector: "Corporate", src: ananta },
  { name: "Embio", short: "Embio", sector: "Corporate", src: embio },
  // TODO: name this client (colourful emblem, 2nd row of the flyer) and set its sector.
  { name: "Government client", short: "Government client", sector: "Government & PSU", src: unidentified },
];
