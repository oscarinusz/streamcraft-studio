class_name JuiceController
extends Node

@export var max_offset: Vector2 = Vector2(18.0, 14.0)
@export var max_roll_rad: float = 0.05
@export var trauma_decay: float = 2.4

var _trauma: float = 0.0
var _target_camera: Camera2D = null
var _rng := RandomNumberGenerator.new()

func _ready() -> void:
	_rng.randomize()
	_target_camera = get_viewport().get_camera_2d()

func _process(delta: float) -> void:
	if _trauma <= 0.0:
		return
	_trauma = maxf(0.0, _trauma - trauma_decay * delta)
	var cam := _target_camera if is_instance_valid(_target_camera) else get_viewport().get_camera_2d()
	if cam == null:
		return
	var intensity := _trauma * _trauma
	cam.offset = Vector2(
		max_offset.x * intensity * _rng.randf_range(-1.0, 1.0),
		max_offset.y * intensity * _rng.randf_range(-1.0, 1.0)
	)
	cam.rotation = max_roll_rad * intensity * _rng.randf_range(-1.0, 1.0)

func add_trauma(amount: float) -> void:
	_trauma = clampf(_trauma + amount, 0.0, 1.0)

func hit_stop(duration_sec: float = 0.06, time_scale: float = 0.05) -> void:
	var prev_scale := Engine.time_scale
	Engine.time_scale = clampf(time_scale, 0.01, 1.0)
	await get_tree().create_timer(duration_sec, true, false, true).timeout
	Engine.time_scale = prev_scale

func flash_sprite(target: CanvasItem, flash_duration: float = 0.11) -> void:
	if target == null or target.material == null:
		return
	var mat := target.material as ShaderMaterial
	if mat == null:
		return
	mat.set_shader_parameter("flash_amount", 1.0)
	var tw := target.create_tween()
	tw.tween_property(mat, "shader_parameter/flash_amount", 0.0, flash_duration)
