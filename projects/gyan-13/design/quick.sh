#!/bin/bash
# quick.sh OUT t1,t2,... : full-size stills, 3 at a time, plus one montage
O=$1; rm -rf $O; mkdir -p $O; IFS=, read -ra T <<< "$2"; n=${#T[@]}
for k in 0 1 2; do L=(); for ((i=k;i<n;i+=3)); do L+=(${T[i]}); done; [ ${#L[@]} -gt 0 ] && (node render/stills.mjs --project projects/gyan-13/gyan-13.json --out $O --times $(IFS=,; echo "${L[*]}") | grep -v "no page errors" | grep -i err) & done; wait
ffmpeg -y -v error -pattern_type glob -i "$O/f_*.jpg" -vf "scale=${3:-420}:-1,tile=${4:-6}x$(( (n + ${4:-6} - 1) / ${4:-6} )):padding=4" -frames:v 1 $O/m.jpg
