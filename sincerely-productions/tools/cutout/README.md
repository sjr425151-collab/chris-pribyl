# Subject cutout for the signature scene

Regenerates `src/assets/signature/silhouette-01-cutout.png` (RGBA) and `silhouette-01-plate.jpg`
(the studio wall with the subject removed, the watermark and grain kept) from the original
`src/assets/photos/silhouette-01.jpg`. The photograph itself is never edited.

1. `ml.py` runs BiRefNet-lite (MIT; ONNX weights from Hugging Face `onnx-community/BiRefNet_lite-ONNX`,
   saved as `$CUTOUT_WORK/model/birefnet_lite.onnx`, not committed) for the structural mask.
2. `matte.py` refines it deterministically:
   - estimates the wall under the subject (normalised convolution);
   - takes the physical alpha `(wall − pixel) / (wall − black)` for dark detail (hair strands,
     fingers, cuffs), where it is exact;
   - keeps the model's mask for the light sleeves and tee;
   - recovers true edge colour, so there is no white fringe;
   - builds the clean plate with matched grain.

   It also writes review composites over black and red.

```sh
pip install onnxruntime numpy scipy pillow
CUTOUT_WORK=/tmp/cutout python3 tools/cutout/ml.py && CUTOUT_WORK=/tmp/cutout python3 tools/cutout/matte.py
cp /tmp/cutout/cutout.png src/assets/signature/silhouette-01-cutout.png
cp /tmp/cutout/plate.jpg src/assets/signature/silhouette-01-plate.jpg
```
