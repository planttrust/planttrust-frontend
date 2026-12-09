// A colour per crop, for project cards without a photo. White text passes contrast on each.
const CROP_COLOURS: Record<string, string> = {
  tea: 'bg-[#2e6b47]',
  cinnamon: 'bg-[#9a5530]',
  coconut: 'bg-[#8a6a2f]',
  rubber: 'bg-[#4f5d3a]',
  paddy: 'bg-[#5f6b1d]',
};

/** The crop's colour class; crops not in the list get the brand green. */
export function cropColour(crop: string) {
  return CROP_COLOURS[crop.trim().toLowerCase()] ?? 'bg-brand';
}
