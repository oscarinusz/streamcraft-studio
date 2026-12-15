shader_type canvas_item;

uniform sampler2D SCREEN_TEXTURE : hint_screen_texture, filter_linear_mipmap;
uniform float curvature : hint_range(0.0, 0.25) = 0.08;
uniform float scanline_strength : hint_range(0.0, 0.6) = 0.22;
uniform float chroma_offset : hint_range(0.0, 0.008) = 0.0022;
uniform float vignette_strength : hint_range(0.0, 1.0) = 0.28;

vec2 warp_uv(vec2 uv) {
	vec2 centered = uv * 2.0 - 1.0;
	vec2 offset = centered.yx / vec2(4.0, 4.0);
	centered += centered * offset * offset * (curvature * 10.0);
	return centered * 0.5 + 0.5;
}

void fragment() {
	vec2 uv = warp_uv(SCREEN_UV);
	if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
		COLOR = vec4(0.02, 0.02, 0.04, 1.0);
	} else {
		float r = texture(SCREEN_TEXTURE, uv + vec2(chroma_offset, 0.0)).r;
		float g = texture(SCREEN_TEXTURE, uv).g;
		float b = texture(SCREEN_TEXTURE, uv - vec2(chroma_offset, 0.0)).b;
		vec3 col = vec3(r, g, b);
		float scan = sin(uv.y * 540.0 * PI) * 0.5 + 0.5;
		col *= 1.0 - scanline_strength * (1.0 - scan);
		vec2 d = uv - vec2(0.5);
		col *= 1.0 - dot(d, d) * vignette_strength * 2.2;
		COLOR = vec4(col, 1.0);
	}
}
