#!/usr/bin/env python3
from pathlib import Path
from PIL import Image

OUTPUT_DIR = Path("/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/user-management-deck-build/readable-assets")
SOURCE_DIRS = [
    Path("/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/auth-core-screenshots"),
    Path("/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/commercials-core-screenshots"),
    Path("/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/warehouse-core-screenshots"),
    Path("/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/geofence-core-screenshots"),
    Path("/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/user-management-screenshots"),
    Path("/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/management-core-screenshots"),
]

SPECIAL_CROPS = {
    "user-management-screenshots__07-row-actions-menu.png": (560, 1050),
    "user-management-screenshots__09-deactivate-user-confirmation.png": (560, 1050),
    "user-management-screenshots__11-toolbar-search-export.png": (300, 1050),
}


def output_name(source: Path) -> str:
    return f"{source.parent.name}__{source.name}"


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    for source_dir in SOURCE_DIRS:
        for source in sorted(source_dir.glob("*.png")):
            target = OUTPUT_DIR / output_name(source)
            with Image.open(source) as image:
                width, height = image.size
                name = output_name(source)
                if name in SPECIAL_CROPS:
                    top, crop_height = SPECIAL_CROPS[name]
                    top = min(max(top, 0), max(height - 1, 0))
                    crop_height = min(crop_height, height - top)
                elif height > 1150:
                    top = 0
                    crop_height = min(height, 1050)
                else:
                    if target.exists():
                        target.unlink()
                    continue

                cropped = image.crop((0, top, width, top + crop_height))
                cropped.save(target)
                print(f"{target} ({width}x{height} -> y={top}, {width}x{crop_height})")


if __name__ == "__main__":
    main()
