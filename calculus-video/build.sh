#!/bin/bash
# build.sh <workdir> <folder with sfx_lib.py> : frames, sound, MP4
set -e; W=$1; python3 data.py; node render.js $W 4; python3 ../waves-video/sfx.py $W/cues.json $W/a.wav $2
ffmpeg -v error -y -framerate 30 -i $W/%05d.jpg -i $W/a.wav -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart -shortest chapter3-derivatives.mp4
ls -la chapter3-derivatives.mp4
