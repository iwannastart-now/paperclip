import { t } from "@/i18n";
import type { DirectionKit } from "../../kit";
import { ThreadWorkProduct } from "./ThreadWorkProduct";
import { ThreadAttachments } from "./ThreadAttachments";
import { PanelBody } from "./PanelBody";
import { GalleryStack, GalleryStacks } from "./Gallery";

/** The control: the components that ship today, fed with the lab's fixtures. */
export const kit: DirectionKit = {
  id: "today",
  name: "0.Today",
  get tagline() { return t("artifactLab.copy.whatShipsNowOutlinedCardsOnThePageFill"); },
  ThreadWorkProduct,
  ThreadAttachments,
  PanelBody,
  GalleryStacks,
  GalleryStack,
};
