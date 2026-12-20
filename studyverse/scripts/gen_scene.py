import json, math
S = 0.76  # desk surface
DZ = -0.8
def yaw_to(x, z, tx=0.0, tz=0.0):
    return round(math.degrees(math.atan2(tx - x, tz - z)), 2)
def prop(id, name, asset, pos, rotY, size, label, comps=None, physics=True, collider=None):
    c = {"OneHandGrabbable": {"rotate": True, "translate": True}, "StudyProp": {"label": label}}
    if physics:
        c["PhysicsBody"] = {"state": "DYNAMIC", "linearDamping": 0.1, "angularDamping": 0.4}
        c["PhysicsShape"] = {"shape": "Box", "dimensions": list(collider or size), "friction": 0.7, "restitution": 0.05, "density": 0.6}
    if comps: c = comps
    return {"id": id, "name": name, "content": {"type": "asset", "asset": asset, "castShadow": True, "receiveShadow": True},
            "transform": {"position": [round(v, 4) for v in pos], "rotationDeg": [0, rotY, 0]}, "components": c}
book = [0.17, 0.034, 0.235]
nodes = [
  {"id": "study-room-shell", "name": "Study Room", "framingRole": "support", "content": {"type": "asset", "asset": "study-room-shell", "receiveShadow": True},
   "components": {"LocomotionEnvironment": {}}},
  {"id": "floor-collider", "name": "Floor Collider", "transform": {"position": [0, -0.02, -0.05]},
   "components": {"PhysicsBody": {"state": "STATIC"}, "PhysicsShape": {"shape": "Box", "dimensions": [5, 0.04, 4.5], "friction": 0.8}}},
  {"id": "study-desk", "name": "Study Desk", "content": {"type": "asset", "asset": "study-desk", "castShadow": True, "receiveShadow": True},
   "transform": {"position": [0, 0, DZ]}},
  {"id": "desk-collider", "name": "Desk Collider", "transform": {"position": [0, S - 0.0175, DZ]},
   "components": {"PhysicsBody": {"state": "STATIC"}, "PhysicsShape": {"shape": "Box", "dimensions": [1.5, 0.035, 0.72], "friction": 0.8}}},
  {"id": "study-chair", "name": "Study Chair", "content": {"type": "asset", "asset": "study-chair", "castShadow": True, "receiveShadow": True},
   "transform": {"position": [0.98, 0, -0.32], "rotationDeg": [0, -68, 0]}},
  {"id": "bookshelf", "name": "Bookshelf", "content": {"type": "asset", "asset": "bookshelf", "castShadow": True, "receiveShadow": True},
   "transform": {"position": [-2.33, 0, -1.15], "rotationDeg": [0, 90, 0]}},
  {"id": "floor-plant", "name": "Floor Plant", "content": {"type": "asset", "asset": "floor-plant", "castShadow": True, "receiveShadow": True},
   "transform": {"position": [1.95, 0, -1.85]}},
  {"id": "desk-lamp", "name": "Desk Lamp", "content": {"type": "asset", "asset": "desk-lamp", "castShadow": True},
   "transform": {"position": [-0.6, S, -1.0], "rotationDeg": [0, 200, 0]},
   "children": [{"id": "desk-lamp-light", "name": "Lamp Light", "transform": {"position": [0.2, 0.33, 0]},
      "components": {"PointLight": {"color": [1, 0.78, 0.52, 1], "intensity": 0.9, "distance": 3, "decay": 2}}}]},
  {"id": "wall-clock", "name": "Wall Clock", "content": {"type": "asset", "asset": "wall-clock"},
   "transform": {"position": [-1.78, 1.92, -2.29]}, "components": {"WallClock": {}}},
  prop("book-red", "Book (red)", "book-red", [-0.3, S + 0.017, DZ - 0.17], 8, book, "Organic Chemistry"),
  prop("book-blue", "Book (blue)", "book-blue", [-0.3, S + 0.051 + 0.001, DZ - 0.17], -5, book, "Linear Algebra"),
  prop("book-sand", "Book (sand)", "book-sand", [-0.31, S + 0.085 + 0.002, DZ - 0.16], 14, book, "World History"),
  prop("notebook", "Notebook", "notebook", [0.0, S + 0.007 + 0.001, -0.6], 0, [0.32, 0.014, 0.22], "Notebook"),
  prop("pencil", "Pencil", "pencil", [0.27, S + 0.008, -0.58], 24, [0.18, 0.009, 0.009], "Pencil", collider=[0.18, 0.016, 0.03]),
  prop("mug", "Mug", "mug", [0.36, S + 0.049 + 0.001, -0.74], -30, [0.1, 0.098, 0.082], "Mug"),
  prop("globe", "Globe", "globe", [-0.5, S + 0.15 + 0.001, -0.62], 20, None, "Globe",
       comps={"TwoHandsGrabbable": {"rotate": True, "translate": True, "scale": True, "scaleMin": [0.5, 0.5, 0.5], "scaleMax": [3, 3, 3]}, "StudyProp": {"label": "Globe"}}, physics=False),
  {"id": "pomodoro-panel", "name": "Pomodoro Timer", "content": {"type": "asset", "asset": "pomodoro-panel"},
   "transform": {"position": [0.52, S + 0.2, -0.98], "rotationDeg": [-10, yaw_to(0.52, -0.98, 0, 0.0), 0], "scale": 0.13},
   "components": {"RayInteractable": {}, "PokeInteractable": {},
     "Pomodoro": {"phase": "focus", "remaining": 1500, "running": False, "focusMinutes": 25, "shortMinutes": 5, "longMinutes": 15, "completedFocus": 0},
     "AudioSource": {"src": "./audio/chime.mp3", "maxInstances": 2, "playbackMode": "fade-restart"}}},
  {"id": "welcome-panel", "name": "Welcome Panel", "content": {"type": "asset", "asset": "welcome-panel"},
   "transform": {"position": [1.45, 1.45, -1.55], "rotationDeg": [0, yaw_to(1.45, -1.55, 0, 0.3), 0], "scale": 0.2},
   "components": {"RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "session", "name": "Study Session", "components": {"StudySession": {"environment": "modern-study", "seated": False}}},
  {"id": "sun", "name": "Window Sun", "transform": {"position": [-1.6, 4.2, -5.2], "rotationDeg": [-38, -162, 0]},
   "components": {"DirectionalLight": {"color": [1, 0.9, 0.76, 1], "intensity": 2.6, "castShadow": True, "shadowMapSize": "2048",
     "shadowCameraSize": 4, "shadowCameraNear": 1, "shadowCameraFar": 14, "shadowRadius": 4, "shadowBias": -0.0003, "shadowNormalBias": 0.02}}},
  {"id": "fill", "name": "Room Fill", "components": {"HemisphereLight": {"skyColor": [0.86, 0.88, 0.95, 1], "groundColor": [0.45, 0.36, 0.28, 1], "intensity": 0.9}}},
  {"id": "ceiling-light", "name": "Ceiling Light", "transform": {"position": [0, 2.7, -0.3]},
   "components": {"PointLight": {"color": [1, 0.92, 0.82, 1], "intensity": 3.2, "distance": 7, "decay": 2}}},
]
doc = {
 "version": "iwsdk.scene.v1", "units": "meters",
 "components": {
   "com.iwsdk.components.IBLGradient": {"sky": [0.78, 0.8, 0.86, 1], "equator": [0.82, 0.76, 0.68, 1], "ground": [0.42, 0.33, 0.25, 1], "intensity": 0.55}},
 "environment": {"toneMapping": "aces", "exposure": 1.05, "shadows": True, "shadowMapType": "pcf"},
 "resources": {},
 "nodes": nodes,
 "authoring": {"views": [
   {"id": "hero", "role": "hero", "projection": "perspective", "position": [0.0, 1.5, 0.55], "target": [0.0, 0.95, -1.4], "fov": 62},
   {"id": "player-eye", "role": "diagnostic", "projection": "perspective", "position": [0, 1.6, 0], "target": [0, 1.0, -1.2], "fov": 90},
   {"id": "top", "role": "diagnostic", "projection": "orthographic", "position": [0, 8, -0.05], "target": [0, 0, -0.05], "height": 5.2}]}
}
json.dump(doc, open('public/scenes/main.iwsdk.scene.json', 'w'), indent=2)
print('nodes', len(nodes))
