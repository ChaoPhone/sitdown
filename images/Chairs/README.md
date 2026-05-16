# Chair Assets Specification

## Image Specifications
- **Size**: 150x150 pixels (normalized)
- **Format**: PNG (transparent background)

## Chair Types

### Normal Chairs
| Filename | Description | Used In |
|----------|-------------|---------|
| chair-1.png | Normal chair | Level 1, Level 2 |
| chair-2.png | Normal chair | Level 1, Level 2 |
| chair-3.png | Normal chair | Level 1, Level 2 |
| chair-4.png | Normal chair | Level 1, Level 2 |
| chair-5.png | Normal chair | Level 1, Level 2 |
| chair-6.png | Normal chair | Level 1, Level 2 |
| chair-7.png | Normal chair | Level 1, Level 2 |

### Special Chairs (Level 2)
| Filename | Effect | Trigger |
|----------|---------|---------|
| fake.png | Fake chair | Player falls, instant lose |
| spring.png | Spring chair | Bounce player, reverse velocity |
| bomb.png | Bomb chair | Damage player (TODO) |
| ice.png | Ice chair | Freeze player for 3s, speed halved |
| speed.png | Speed chair | Boost player (TODO) |
| wheel.png | Wheel chair | Moving chair (TODO) |

## Game Indicator Colors
- Normal chair: No special indicator
- Fake chair: Gray indicator, label "Fake"
- Spring chair: Orange indicator, label "Spring"
- Ice chair: Cyan indicator, label "Ice"

## Collision Detection
- **Detection area**: Center of chair seat
- **Detection radius**: 45 pixels
- **Win condition**: Player on normal chair when countdown ends

---

**Last Updated**: 2026-05-17