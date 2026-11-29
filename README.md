# EMO Pocket

A nonverbal camera-aware browser companion. Tap to wake, stroke the face or enable the front camera. মুখগুলো opens a contact sheet of all 1,000 individually selectable portraits.

The library comprises 40 asymmetric eye, brow and pupil designs and 25 distinct mouth/cheek designs. Each pairing is independently drawable in one still frame and has a fixed audio arrangement. These are composite portraits, not 1,000 emotion categories or 1,000 recordings. The four original nonverbal recordings are sequenced with expression-specific pitch, articulation, timing and duration.

Face-api.js classifies visible facial expressions locally. MediaPipe Gesture Recognizer and EfficientDet Lite0 add hand signs and recognizable objects. Their pinned WebAssembly runtime and model weights are downloaded on first camera use. The face model continues if an optional download fails. The camera requests video only; no audio input, uploaded frames, spoken dialogue or API key. A session-local behaviour controller filters short detections, prioritizes cues, holds portraits and suppresses repeated responses. The face looks around independently between observations. This is scene recognition with rules for behaviour, not general video understanding.

## Credits

The face-api.js license is in vendor/vision/LICENSE. Optional computer vision uses Google MediaPipe Tasks Vision. Baby Laugh by reinsamba (CC BY 3.0): https://commons.wikimedia.org/wiki/File:Baby_Laugh.ogg . License: https://creativecommons.org/licenses/by/3.0/ . The app trims, fades and pitch-shifts excerpts. Additional nonverbal voice stems were synthesized with Piper's bn_BD-google-medium voice. Original portrait artwork and behaviours take inspiration from LivingAI EMO.

## LivingAI references and Pocket adaptations

The silent activity menu is under খেলো. Sources include LivingAI's EMO overview, the launch video (https://www.youtube.com/watch?v=abqUMxj-1WI), the daily schedule chapter guide (https://www.youtube.com/watch?v=5wh3EEZZzUE), the gameplay and features index (https://forums.living.ai/t/6625), and the fishing update (https://forums.living.ai/t/16443).

The local daily clock selects screen vignettes; touch interrupts them. Games include RPS with visible gestures, tic-tac-toe, bug targeting, fishing, fruit, treasure, memory, rhythm, angry EMO, hands up, paint targets, solo snake and a dice race. Their rules, art and controls are original Pocket adaptations. Local utilities include camera photos, pencil-filter portraits, optional on-device friend enrollment (up to ten), clocks, foreground alarms, care, piano, screen lighting, saved achievements, birthday and weather (Open-Meteo). Face descriptors are saved only after explicit enrollment. No microphone is requested.

Not reproduced: proprietary firmware, voice chat, actual accessory control, home-station sensors, physical tricks, networked robot-to-robot games or fishing leaderboards. No exhaustive catalogue of every YouTube upload or exact firmware parity is claimed. The local sketch filter is not a generative anime portrait model. Timers require an active page for on-time display; overdue alarms are shown on return.
