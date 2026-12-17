# Coloring-Book Line-Art Prompt Rules

Use these constraints for every Stage 01 image generation prompt:

1. **Pure Black & White Only:** Thick, uniform `#000000` ink outlines on a pure `#FFFFFF` background. Zero gray shading, zero gradients, zero cross-hatching, zero stippling, zero drop shadows.
2. **Closed Contours:** Every major object and background band must be bounded by continuous, closed outlines so flood-fill / connected-component tracing isolates clean regions without leaking.
3. **K–6 Touch-Target Density:** Target **10 to 22 distinct enclosed white regions** (avoid tiny 2px speckles or intricate filigree).
4. **Zero Text or PII:** No letters, numbers, labels, signatures, or watermarks anywhere in the image.
5. **Aspect Ratio:** 16:10 landscape framing (maps cleanly to `viewBox="0 0 480 300"`).

## Prompt Template
> Clean K-6 children's coloring book illustration of [SCENE], 16:10 landscape composition. Bold, smooth, uniform pure-black (`#000000`) closed outlines on a pure flat white (`#FFFFFF`) background. Simple rounded shapes, 10 to 20 large distinct enclosed areas easy for kids to tap and color. No shading, no gradients, no gray tones, no hatching, no textures, no text, no letters, no numbers.
