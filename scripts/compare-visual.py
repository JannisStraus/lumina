"""比较内置浏览器采集的 PNG 矩阵；依赖 Pillow，不启动浏览器。"""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageChops


def compare_images(baseline: Path, actual: Path, threshold: int) -> dict:
    """逐像素比较相同尺寸的截图，返回超过通道容差的像素比例。"""
    with Image.open(baseline) as original, Image.open(actual) as current:
        original = original.convert("RGB")
        current = current.convert("RGB")
        if original.size != current.size:
            return {"file": actual.name, "ratio": 1.0, "error": "截图尺寸不同", "baseline": original.size, "actual": current.size}
        difference = ImageChops.difference(original, current)
        channels = difference.split()
        maximum = ImageChops.lighter(ImageChops.lighter(channels[0], channels[1]), channels[2])
        histogram = maximum.histogram()
        changed = sum(histogram[threshold + 1:])
        return {"file": actual.name, "changed_pixels": changed, "ratio": changed / (original.width * original.height)}


def main() -> None:
    """校验整个场景集合，任何缺图、尺寸变化或超阈值差异都返回失败。"""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("actual", type=Path)
    parser.add_argument("--threshold", type=int, default=6, help="每通道容差，默认 6/255，吸收 GPU 模糊阴影的栅格化舍入差异")
    parser.add_argument("--max-ratio", type=float, default=0)
    args = parser.parse_args()
    if not 0 <= args.threshold <= 255 or not 0 <= args.max_ratio <= 1:
        parser.error("threshold 应在 0..255 内，max-ratio 应在 0..1 内")
    expected = {file.name for file in args.baseline.glob("*.png")}
    received = {file.name for file in args.actual.glob("*.png")}
    if not expected or expected != received:
        parser.error(f"截图集合不一致：缺少 {sorted(expected - received)}，多出 {sorted(received - expected)}")
    results = [compare_images(args.baseline / name, args.actual / name, args.threshold) for name in sorted(expected)]
    print(json.dumps(results, ensure_ascii=False, indent=2))
    raise SystemExit(1 if any(result.get("error") or result["ratio"] > args.max_ratio for result in results) else 0)


if __name__ == "__main__":
    main()
