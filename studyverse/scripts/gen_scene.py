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
   "transform": {"position": [-0.62, S, -1.1], "rotationDeg": [0, 200, 0]},
   "children": [{"id": "desk-lamp-light", "name": "Lamp Light", "transform": {"position": [0.2, 0.33, 0]},
      "components": {"PointLight": {"color": [1, 0.78, 0.52, 1], "intensity": 0.9, "distance": 3, "decay": 2}}}]},
  {"id": "wall-clock", "name": "Wall Clock", "content": {"type": "asset", "asset": "wall-clock"},
   "transform": {"position": [-1.78, 1.92, -2.29]}, "components": {"WallClock": {}}},
  prop("book-red", "Book (red)", "book-red", [-0.3, S + 0.017, DZ - 0.17], 8, book, "Organic Chemistry"),
  prop("book-blue", "Book (blue)", "book-blue", [-0.3, S + 0.051 + 0.001, DZ - 0.17], -5, book, "Linear Algebra"),
  prop("book-sand", "Book (sand)", "book-sand", [-0.31, S + 0.085 + 0.002, DZ - 0.16], 14, book, "World History"),
  {"id": "notebook", "name": "Notebook", "content": {"type": "asset", "asset": "notebook", "castShadow": True, "receiveShadow": True},
   "transform": {"position": [0.24, S + 0.007, -0.6]},
   "components": {"StudyProp": {"label": "Notebook"}, "RayInteractable": {}, "PokeInteractable": {},
     "PhysicsBody": {"state": "STATIC"}, "PhysicsShape": {"shape": "Box", "dimensions": [0.4, 0.014, 0.27], "friction": 0.8},
     "DrawSurface": {"surface": "NotebookPages", "panel": "notebook-ink", "width": 0.4, "height": 0.27, "pixels": 2048, "paper": "ruled", "ink": "blue"}}},
  {**prop("pencil", "Pencil", "pencil", [0.53, S + 0.008, -0.56], 75, [0.18, 0.009, 0.009], "Pencil", collider=[0.18, 0.016, 0.03]),
   "components": {**prop("pencil", "", "pencil", [0, 0, 0], 0, [0.18, 0.009, 0.009], "Pencil", collider=[0.18, 0.016, 0.03])["components"],
     "Marker": {"tipOffset": 0.094, "alongX": True}}},
  prop("mug", "Mug", "mug", [0.63, S + 0.049 + 0.001, -0.74], -30, [0.1, 0.098, 0.082], "Mug"),
  prop("globe", "Globe", "globe", [-0.6, S + 0.15 + 0.001, -0.74], 20, None, "Globe",
       comps={"TwoHandsGrabbable": {"rotate": True, "translate": True, "scale": True, "scaleMin": [0.5, 0.5, 0.5], "scaleMax": [3, 3, 3]}, "StudyProp": {"label": "Globe"}}, physics=False),
  {"id": "pomodoro-panel", "name": "Pomodoro Timer", "content": {"type": "asset", "asset": "pomodoro-panel"},
   "transform": {"position": [0.52, S + 0.2, -0.98], "rotationDeg": [-10, yaw_to(0.52, -0.98, 0, 0.0), 0], "scale": 0.13},
   "components": {"RayInteractable": {}, "PokeInteractable": {},
     "Pomodoro": {"phase": "focus", "remaining": 1500, "running": False, "focusMinutes": 25, "shortMinutes": 5, "longMinutes": 15, "completedFocus": 0},
     "AudioSource": {"src": "./audio/chime.mp3", "maxInstances": 2, "playbackMode": "fade-restart"}}},
  {"id": "welcome-panel", "name": "Welcome Panel", "content": {"type": "asset", "asset": "welcome-panel"},
   "transform": {"position": [-1.72, 1.32, -2.22], "rotationDeg": [0, 18, 0], "scale": 0.19},
   "components": {"RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "desk-book", "name": "Desk Book", "content": {"type": "asset", "asset": "open-book", "castShadow": True, "receiveShadow": True},
   "transform": {"position": [-0.19, S, -0.62]},
   "components": {"Reader": {"doc": 0, "page": 0, "pageCount": 0, "loading": False}, "RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "reader-panel", "name": "Book Controls", "content": {"type": "asset", "asset": "reader-panel"},
   "transform": {"position": [-0.19, S + 0.028, -0.462], "rotationDeg": [-68, 0, 0], "scale": 0.095},
   "components": {"RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "notebook-ink", "name": "Notebook Ink", "content": {"type": "asset", "asset": "ink-panel"},
   "transform": {"position": [0.24, S + 0.028, -0.462], "rotationDeg": [-68, 0, 0], "scale": 0.085},
   "components": {"RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "planner-panel", "name": "Study Tasks", "content": {"type": "asset", "asset": "planner-panel"},
   "transform": {"position": [1.0, 1.4, -1.12], "rotationDeg": [0, yaw_to(1.0, -1.12, 0, 0.0), 0], "scale": 0.13},
   "components": {"RayInteractable": {}, "PokeInteractable": {}, "TaskList": {"done": 0, "total": 5}}},
  {"id": "whiteboard", "name": "Whiteboard", "content": {"type": "asset", "asset": "whiteboard", "receiveShadow": True},
   "transform": {"position": [2.482, 1.45, -0.7], "rotationDeg": [0, -90, 0]},
   "components": {"RayInteractable": {}, "DrawSurface": {"surface": "BoardSurface", "panel": "board-ink", "width": 1.6, "height": 1.0, "pixels": 2048, "paper": "blank", "ink": "black"}}},
  {"id": "board-ledge-collider", "name": "Board Ledge Collider", "transform": {"position": [2.447, 0.908, -0.7]},
   "components": {"PhysicsBody": {"state": "STATIC"}, "PhysicsShape": {"shape": "Box", "dimensions": [0.07, 0.012, 0.96], "friction": 0.9}}},
  {"id": "marker", "name": "Marker", "content": {"type": "asset", "asset": "marker", "castShadow": True},
   "transform": {"position": [2.445, 0.93, -0.75], "rotationDeg": [90, 0, 0]},
   "components": {"OneHandGrabbable": {"rotate": True, "translate": True}, "StudyProp": {"label": "Marker"}, "Marker": {"tipOffset": 0.07, "alongX": False},
     "PhysicsBody": {"state": "DYNAMIC", "linearDamping": 0.2, "angularDamping": 0.6},
     "PhysicsShape": {"shape": "Box", "dimensions": [0.02, 0.16, 0.02], "friction": 0.8, "restitution": 0.02, "density": 0.6}}},
  {"id": "board-ink", "name": "Board Ink", "content": {"type": "asset", "asset": "ink-panel"},
   "transform": {"position": [2.46, 1.22, 0.36], "rotationDeg": [0, -90, 0], "scale": 0.12},
   "components": {"RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "shelf-book-blue", "name": "Shelf Book (blue)", "content": {"type": "asset", "asset": "shelf-book-blue", "castShadow": True},
   "transform": {"position": [-2.305, 1.1765, -1.4], "rotationDeg": [0, 90, 0]},
   "components": {"ShelfBook": {"doc": 0}, "RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "shelf-book-red", "name": "Shelf Book (red)", "content": {"type": "asset", "asset": "shelf-book-red", "castShadow": True},
   "transform": {"position": [-2.305, 1.1765, -1.45], "rotationDeg": [0, 90, 0]},
   "components": {"ShelfBook": {"doc": 1}, "RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "shelf-book-green", "name": "Shelf Book (green)", "content": {"type": "asset", "asset": "shelf-book-green", "castShadow": True},
   "transform": {"position": [-2.305, 1.1765, -1.5], "rotationDeg": [0, 90, 0]},
   "components": {"ShelfBook": {"doc": 2}, "RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "orbit-deck", "name": "Orbit Deck", "content": {"type": "asset", "asset": "orbit-deck", "receiveShadow": True},
   "components": {"EnvScope": {"only": "space"}}},
  {"id": "earth", "name": "Earth", "content": {"type": "asset", "asset": "earth"}, "components": {"EnvScope": {"only": "space"}}},
  {"id": "places-panel", "name": "Places Panel", "content": {"type": "asset", "asset": "places-panel"},
   "transform": {"position": [-1.0, 1.42, -1.12], "rotationDeg": [0, yaw_to(-1.0, -1.12), 0], "scale": 0.13},
   "components": {"RayInteractable": {}, "PokeInteractable": {}}},
  {"id": "session", "name": "Study Session", "components": {"StudySession": {"environment": "room", "seated": False}}},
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
ROOM_ONLY = ['study-room-shell', 'bookshelf', 'floor-plant', 'wall-clock', 'whiteboard', 'board-ink', 'shelf-book-blue', 'shelf-book-red', 'shelf-book-green', 'marker', 'board-ledge-collider']
def scope(n):
    if n.get("id") in ROOM_ONLY:
        n.setdefault("components", {})["EnvScope"] = {"only": "room"}
for n in nodes: scope(n)
json.dump(doc, open('public/scenes/main.iwsdk.scene.json', 'w'), indent=2)
print('nodes', len(nodes))
