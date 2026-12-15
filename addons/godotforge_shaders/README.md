# GodotForge 2D Shaders & Juice (Godot 4.3+ / MIT)

6 copy-pasteable 2D `canvas_item` shaders + `JuiceController` (trauma camera shake, hit-stop, shader flash):

- `hit_flash.gdshader` — Combat flash (`flash_amount`, `flash_color`)
- `pixel_outline.gdshader` — 1–8px clean pixel-art silhouette (`include_corners`)
- `dissolve_burn.gdshader` — Procedural hash-noise fire dissolve (zero external NoiseTexture needed)
- `water_ripple.gdshader` — Animated sine UV distortion
- `retro_crt.gdshader` — Full-screen CRT scanlines + curvature (`hint_screen_texture`)
- `aura_glow.gdshader` — Pulsing power-up halo
- `camera_shake_juice.gd` — `JuiceController` (`add_trauma()`, `hit_stop()`, `flash_sprite()`)

## Usage
1. Enable **GodotForge 2D Shaders & Juice** under `Project -> Project Settings -> Plugins` (or assign any `.gdshader` directly to a `ShaderMaterial` on `Sprite2D` / `ColorRect`).
2. Test shader parameters live in your browser: https://oscarinusz.github.io/streamcraft-studio/tools/godot-shader-playground.html
3. Optional Pro Kit (Inventory, Branching Dialogue, Hitbox/Hurtbox Combat, JSON Save + full Godot 4.3 project):
   - itch.io: https://streamcraftstudio.itch.io/godotforge-4-6-free-2d-shaders-mit-complete-rpg-systems-kit
   - Payhip: https://payhip.com/b/Ua1PY (or All 10 Packs Mega Bundle: https://payhip.com/b/ivjMY)
