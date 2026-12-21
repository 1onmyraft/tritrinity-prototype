// Russ's photographs. Astro resizes and converts them to WebP at build time.
// Replace with the full-resolution originals (same filenames) when he sends them.
import type { ImageMetadata } from "astro";
import heroWaterLily from "../assets/photos/hero-water-lily.jpg";
import bottleInGarden from "../assets/photos/bottle-in-garden.jpg";
import waterLilyInHand from "../assets/photos/water-lily-in-hand.jpg";
import waterLilyBudHand from "../assets/photos/water-lily-bud-hand.jpg";
import waterLilyBloom from "../assets/photos/water-lily-bloom.jpg";
import waterLiliesPads from "../assets/photos/water-lilies-pads.jpg";
import waterLilyCloseup from "../assets/photos/water-lily-closeup.jpg";

export interface Photo {
  src: ImageMetadata;
  alt: string;
}

export const garden: Photo[] = [
  { src: waterLilyInHand, alt: "A blue water lily on its pad, held in an open hand" },
  { src: waterLilyBudHand, alt: "A half-open water lily in a palm" },
  { src: waterLilyBloom, alt: "Two blue water lilies open in the sun" },
  { src: waterLiliesPads, alt: "White water lilies among green pads" },
  { src: waterLilyCloseup, alt: "A lily from directly above, gold center and violet tips" },
];

export const story: Photo[] = [
  { src: heroWaterLily, alt: "A blue water lily lying on a speckled pad in the grass" },
  { src: bottleInGarden, alt: "A small glass bottle among dried flowers in the garden" },
  { src: waterLilyInHand, alt: "A blue water lily on its pad, held in an open hand" },
];
