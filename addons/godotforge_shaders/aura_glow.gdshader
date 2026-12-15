shader_type canvas_item;

uniform vec4 glow_color : source_color = vec4(0.98, 0.80, 0.08, 1.0);
uniform float pulse_speed : hint_range(0.5, 10.0) = 3.2;
uniform float glow_strength : hint_range(0.0, 2.0) = 0.85;
uniform float edge_radius : hint_range(1.0, 6.0) = 2.0;

void fragment() {
	vec4 base = texture(TEXTURE, UV);
	vec2 px = TEXTURE_PIXEL_SIZE * edge_radius;
	float blur_a = (
		texture(TEXTURE, UV + vec2(px.x, 0.0)).a +
		texture(TEXTURE, UV - vec2(px.x, 0.0)).a +
		texture(TEXTURE, UV + vec2(0.0, px.y)).a +
		texture(TEXTURE, UV - vec2(0.0, px.y)).a
	) * 0.25;
	float pulse = 0.65 + 0.35 * sin(TIME * pulse_speed);
	float halo = clamp(blur_a - base.a, 0.0, 1.0) * glow_strength * pulse;
	vec3 out_rgb = base.rgb + glow_color.rgb * halo;
	COLOR = vec4(out_rgb, max(base.a, halo));
}
