shader_type canvas_item;

uniform float speed : hint_range(0.1, 8.0) = 2.6;
uniform float frequency : hint_range(2.0, 40.0) = 16.0;
uniform float amplitude : hint_range(0.0, 0.08) = 0.015;
uniform vec4 tint : source_color = vec4(0.86, 0.96, 1.0, 1.0);

void fragment() {
	vec2 uv = UV;
	uv.x += sin(uv.y * frequency + TIME * speed) * amplitude;
	uv.y += cos(uv.x * (frequency * 0.8) + TIME * (speed * 1.15)) * (amplitude * 0.5);
	vec4 tex = texture(TEXTURE, uv);
	COLOR = tex * tint;
}
