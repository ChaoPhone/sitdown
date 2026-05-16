"""
图片统一处理脚本
将所有素材图片缩放至标准尺寸
"""
import os
from PIL import Image

# 标准尺寸配置
SIZES = {
    'characters': (200, 200),  # 角色：200×200
    'chairs': (150, 150),      # 凳子：150×150
    'backgrounds': None,       # 背景：保持原尺寸
}

def normalize_image(image_path: str, target_size: tuple[int, int] | None) -> bool:
    """缩放图片至目标尺寸"""
    try:
        img = Image.open(image_path)

        if target_size is None:
            # 保持原尺寸，仅确保PNG格式
            if img.format != 'PNG':
                img.save(image_path, 'PNG')
                print(f"  转换格式: {image_path}")
            return True

        # 缩放图片（保持比例，居中放置）
        original_w, original_h = img.size
        target_w, target_h = target_size

        # 计算缩放比例（保持比例）
        ratio = min(target_w / original_w, target_h / original_h)
        new_w = int(original_w * ratio)
        new_h = int(original_h * ratio)

        # 高质量缩放
        resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)

        # 创建目标尺寸的透明背景
        result = Image.new('RGBA', target_size, (0, 0, 0, 0))

        # 居中放置
        offset_x = (target_w - new_w) // 2
        offset_y = (target_h - new_h) // 2

        if resized.mode == 'RGBA':
            result.paste(resized, (offset_x, offset_y), resized)
        else:
            result.paste(resized, (offset_x, offset_y))

        # 保存（覆盖原文件）
        result.save(image_path, 'PNG')
        print(f"  处理完成: {original_w}×{original_h} -> {target_w}×{target_h}")
        return True

    except Exception as e:
        print(f"  错误: {e}")
        return False

def main():
    """处理images目录下所有图片"""
    images_dir = os.path.dirname(os.path.abspath(__file__))
    parent_dir = os.path.dirname(images_dir)

    print("=" * 50)
    print("图片统一处理脚本")
    print("=" * 50)

    for category, size in SIZES.items():
        category_dir = os.path.join(parent_dir, category)
        if not os.path.exists(category_dir):
            continue

        print(f"\n[{category}] 目标尺寸: {size if size else '保持原尺寸'}")

        # 遍历子目录
        for root, dirs, files in os.walk(category_dir):
            for filename in files:
                if filename.lower().endswith('.png'):
                    filepath = os.path.join(root, filename)
                    print(f"\n处理: {filepath}")
                    normalize_image(filepath, size)

    print("\n" + "=" * 50)
    print("处理完成！")
    print("=" * 50)

if __name__ == '__main__':
    main()