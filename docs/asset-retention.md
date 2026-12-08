# Visual audit asset retention

Keep authored assets and the current approved visual baseline. The playground catalog reads demo baselines to construct a bounded set of thumbnails and light/dark review plates; do not remove these inputs without a catalog comparison.

New exhaustive coverage screenshots and diagnostic screenshots belong in CI artifacts or immutable release assets. Preserve machine-readable coverage reports and approved small reference sets in Git. The container build excludes historical screenshots and prunes source baseline folders after generating thumbnails, before copying into the final image.

Before retiring any existing image, check documentation references, demo markup, visual comparison fixtures, and downstream consumers; use a tagged commit or release archive for recovery. Do not rewrite repository history just to remove historical images.
