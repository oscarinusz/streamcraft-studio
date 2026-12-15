shader_type canvas_item;

uniform vec4 outline_color : source_color = vec4(0.22, 0.74, 0.97, 1.0);
uniform float line_thickness : hint_range(0.0, 8.0) = 1.0;
uniform bool include_corners = false;

void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE * line_thickness;
	vec4 col = texture(TEXTURE, UV);
	float neighbor_alpha = 0.0;
	neighbor_alpha = max(neighbor_alpha, texture(TEXTURE, UV + vec2(px.x, 0.0)).a);
	neighbor_alpha = max(neighbor_alpha, texture(TEXTURE, UV + vec2(-px.x, 0.0)).a);
	neighbor_alpha = max(neighbor_alpha, texture(TEXTURE, UV + vec2(0.0, px.y)).a);
	neighbor_alpha = max(neighbor_alpha, texture(TEXTURE, UV + vec2(0.0, -px.y)).a);
	if (include_corners) {
		neighbor_alpha = max(neighbor_alpha, texture(TEXTURE, UV + vec2(px.x, px.y)).a);
		neighbor_alpha = max(neighbor_alpha, texture(TEXTURE, UV + vec2(-px.x, px.y)).a);
		neighbor_alpha = max(neighbor_alpha, texture(TEXTURE, UV + vec2(px.x, -px.y)).a);
		neighbor_alpha = max(neighbor_alpha, texture(TEXTURE, UV + vec2(-px.x, -px.y)).a);
	}
	float outline = clamp(neighbor_alpha - col.a, 0.0, 1.0);
	COLOR = mix(col, outline_color, outline);
}
