# Character Assets Specification

## Image Specifications
- **Size**: 200x200 pixels
- **Format**: PNG (transparent background)
- **Views**: Front, Back, Side

## Direction Handling

### View Switching Rules
Characters automatically switch views based on movement direction:
- **Moving right** (angle -45° ~ 45°): Front view
- **Moving down** (angle 45° ~ 135°): Front view
- **Moving up** (angle -135° ~ -45°): Back view
- **Moving left** (angle 135° ~ 180° or -180° ~ -135°): Side view

### Horizontal Flip Implementation
**Important**: Left/right direction is implemented via horizontal flip of the side view, not separate images.

```typescript
// Moving left: use side view, no flip
body.sprite.setTexture('rabbit-side');
body.sprite.setFlipX(false);

// Moving right: use side view, horizontal flip
body.sprite.setTexture('rabbit-side');
body.sprite.setFlipX(true);
```

This reduces asset count - only one side image needed for both directions.

## Character Files

### Rabbit (Player) - Character 1
| Filename | Description |
|----------|-------------|
| rabbit-front.png | Front view (default) |
| rabbit-back.png | Back view |
| rabbit-side.png | Side view (used for both left/right) |

**Path**: `images/characters/1_rabbit/`

### Panda (NPC) - Character 2
| Filename | Description |
|----------|-------------|
| panda-front.png | Front view |
| panda-back.png | Back view |
| panda-side.png | Side view |

**Path**: `images/characters/2_panda/`

### Dog - Character 3
| Filename | Description |
|----------|-------------|
| dog-front.png | Front view |
| dog-back.png | Back view |
| dog-side.png | Side view |

**Path**: `images/characters/3_dog/`

### Cat - Character 4
| Filename | Description |
|----------|-------------|
| cat-front.png | Front view |
| cat-back.png | Back view |
| cat-side.png | Side view |

**Path**: `images/characters/4_cat/`

### Bear - Character 5
| Filename | Description |
|----------|-------------|
| bear-front.png | Front view |
| bear-back.png | Back view |
| bear-side.png | Side view |

**Path**: `images/characters/5_bear/`

### Chicken - Character 6
| Filename | Description |
|----------|-------------|
| chicken-front.png | Front view |
| chicken-back.png | Back view |
| chicken-side.png | Side view |

**Path**: `images/characters/6_chicken/`

## Character Physics Data

### Rabbit
| Property | Value | Description |
|----------|-------|-------------|
| Mass | 1.0 kg | Lightweight |
| Collision Radius | 30 px | Smaller hitbox |
| Elasticity | 0.8 | High bounce |
| Friction | 0.992 | Medium friction |
| Traits | Flexible, fast, easy to knock away |

### Panda
| Property | Value | Description |
|----------|-------|-------------|
| Mass | 2.5 kg | Heavyweight |
| Collision Radius | 35 px | Larger hitbox |
| Elasticity | 0.5 | Low bounce |
| Friction | 0.985 | High friction |
| Traits | Stable, slow, strong impact |

## Momentum Collision Formula

```
v1' = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2)
v2' = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2)

Final velocity multiplied by average elasticity.
```

---

**Last Updated**: 2026-05-17