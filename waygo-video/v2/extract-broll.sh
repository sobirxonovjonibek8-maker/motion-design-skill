# name id start frames filter
n=$1;id=$2;ss=$3;fr=$4;vf=$5; mkdir -p b2/$n
G="eq=contrast=1.10:saturation=0.82:gamma=0.93,colorbalance=rs=-.05:bs=.07:rm=.02:bm=-.02:rh=.05:bh=-.05,unsharp=3:3:0.3"
ffmpeg -v error -y -ss $ss -i br/hi/$id.mp4 -frames:v $fr -vf "$vf,$G" -q:v 2 b2/$n/%03d.jpg
