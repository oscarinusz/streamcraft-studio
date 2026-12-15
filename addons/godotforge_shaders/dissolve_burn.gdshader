shader_type canvas_item;

uniform float dissolve_amount : hint_range(0.0, 1.0) = 0.0;
uniform float burn_size : hint_range(0.01, 0.35) = 0.09;
uniform vec4 burn_color : source_color = vec4(1.0, 0.42, 0.08, 1.0);
uniform float noise_scale : hint_range(4.0, 64.0) = 18.0;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float value_noise(vec2 uv) {
	vec2 i = floor(uv);
	vec2 f = fract(uv);
	f = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void fragment() {
	vec4 tex = texture(TEXTURE, UV);
	float n = value_noise(UV * noise_scale);
	float threshold = dissolve_amount * (1.0 + burn_size);
	float edge = smoothstep(threshold - burn_size, threshold, n);
	if (n < threshold - burn_size) {
		discard;
	}
	vec3 col = mix(burn_color.rgb * 1.4, tex.rgb, edge);
	COLOR = vec4(col, tex.a);
}
