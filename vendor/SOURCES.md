# Handtrack.js

The active hand detector uses the SSD320 FPNLite INT8 weights and the browser bundle from [Handtrack.js](https://github.com/victordibia/handtrack.js/tree/69d350a8e8d45105545afd5c858ff502e9220b00). The weight shard is split into eight ordered pieces for parallel browser downloads. Concatenation reproduces the upstream binary. See the licenses in the handtrack directory.

# Previous MediaPipe runtime

The browser runtime and WebAssembly files come from Google's `@mediapipe/tasks-vision` npm package, version 0.10.21.

- [MediaPipe](https://github.com/google-ai-edge/mediapipe)
- [Official hand landmarker examples](https://github.com/google-ai-edge/mediapipe-samples/tree/main/examples/hand_landmarker)
- [Hand Landmarker float16 model bundle, version 1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task)
- [Hand Landmarker model documentation](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker)
