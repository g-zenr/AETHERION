# AETHERION — Art Direction Bible v0.1

## Identity

Original premium HD-2D fantasy, painterly environments with readable sprite silhouettes, warm guild/castle lantern light, teal forest moonlight, violet Abyss magic, weathered gold interfaces. Consistent asset proportions, outline weight, highlight direction and color temperature are more important than image-detail density.

## Palette (initial)

- Deep night: #0B111D
- Slate stone: #1D2933
- Ancient gold: #D1AE76
- Lantern gold: #EFD7A6
- Forest teal: #31554C
- Arcane blue: #2E87A2
- Abyss violet: #665179
- Danger red: #AA4745

Use semantic tokens and contrast-tested foreground text. Respect reduced-motion preference.

## Sprite production rules

- Decide a coherent pixel grid after first character animation is tested. Suggested world tile 32px, standard character frame 64px, portraits 512px, UI icons 64px.
- Front/side/back silhouettes must remain recognizably the same character.
- Do not assume AI-generated sprite sheets are automatically frame-consistent, transparent, or suitable for in-engine animation.
- Record asset ID, prompt, model/source, generation date, usage rights, artist alterations, dimensions, pivot, animations, compression, and applicable expansion namespace.
- Use local optimized files and signed-off artwork. Internet search reference pictures must never be redistributed as original assets.
- Texture atlas packer must preserve padding, anchor point and animations; validate reference integrity during CI.
- Do not generate hundreds of assets before validating one complete animated character and one monster in motion.

## UI design

Readable at mobile widths. Ornamental frames should not block menus or keyboard interaction. Inventory panel, health/mana bars, quest dialogue, guild board, shrine and marketplace should share consistent surfaces, spacing, fonts and focus states.

## Current state

The code uses programmatically drawn PixiJS scenery and character silhouettes as clear **temporary prototypes**, not finished sprite art. Native ChatGPT image generation and game asset processing are separate production steps that require explicit tools and quality review.
