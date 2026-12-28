// Exercise library. slot|name|how|common mistake|shoulder gate 0 sore,1 returning,2 fine|log kind|place 0 floor,1 bar,2 gym|step kg|top reps|saved post|owner|figure
const RAW=`
w1|warm|Easy skipping|3 minutes with a light rope, elbows in, wrists turning. Swap it if the rope bothers your shoulder.|Jumping high. Clear the rope by a thumb's width.|1|x|0||||| sbasic
lsw|warm|Leg swings|Hold a wall. 12 smooth swings front to back on each leg, then 12 across the body.|Bending the back to swing higher.|0|x|0
w2|warm|Triangle head movement|Slip left, slip right, dip in the middle. 3 rounds of 1 minute, no punches.|Bending at the waist. Bend the knees and keep your eyes up.|0|x|0|||DamCoexxeto|miri_boxing
w3|warm|World's greatest stretch|Long lunge, hands inside the front foot, then open one arm to the ceiling. 5 slow on each side.|Letting the back knee and hips sag.|1|x|0
bws|warm|Slow bodyweight squat|15 reps: 3 seconds down, pause, stand. Hips back, knees over toes.|Heels lifting off the floor.|0|x|0
jj|warm|Jumping jacks|3 rounds of 40 seconds, soft knees.|Landing flat and loud.|1|x|0
inch|warm|Inchworm|Fold, walk the hands out to a plank, hold a second, walk back. 8 reps.|Hips sagging in the plank.|1|x|0
squat|anchor|Back squat|Bar on the upper back, brace, sit down between the hips, drive up. Heaviest set first, then drop about 5 kg a set.|Knees caving in on the way up.|1|w|2|2.5|8
dead|anchor|Deadlift|Bar over mid-foot, long back, push the floor away. 3 sets, stop with one good rep left.|Hips shooting up before the bar moves.|1|w|2|2.5|6
hack|anchor|Hack squat machine|Back flat on the pad, feet shoulder-wide, 3 sets of 6 to 10.|Lower back peeling off the pad at the bottom.|0|w|2|5|10
press|anchor|Leg press|Lower until the hips are about to tuck, then press. 3 sets of 8 to 12.|Locking the knees hard at the top.|0|w|2|5|12
thrust|anchor|Hip thrust|Upper back on the bench, chin tucked, push the hips level with the knees and hold for a second. 3 sets of 8 to 12.|Arching the lower back instead of squeezing the glutes.|0|w|2|5|12
bulg|runst|Bulgarian split squat|Back foot on a bench, drop straight down, push through the front heel. 3 sets of 8 on each leg.|Standing too close to the bench.|0|w|0|2|10|DakkqrNJEqx|charlie.brownfit
copen|runst|Copenhagen bridge|Top leg on a bench, lift the hips until the body is straight. 4 sets of 8 on each side.|Starting with a straight leg. Bend the top knee first if it is too hard.|1|r|0|||DglmlUWzP43|jaxonpatersonwright
hamb|runst|Hamstring bridge|Heels far out and toes up, lift the hips. 4 sets of 8.|Heels too close, which turns it into a glute bridge.|0|r|0|||DglmlUWzP43|jaxonpatersonwright
calf|runst|Wall-lean calf raise|Lean on a wall in a straight line, rise onto the big toes, 3 seconds down. 3 sets of 12.|Rolling onto the outside of the feet.|1|r|0|||DglmlUWzP43|jaxonpatersonwright
wallsit|runst|Split-squat hold|Drop into a lunge with the back knee just off the floor and stay there. 4 holds of 30 to 45 seconds on each leg.|Resting the back knee.|0|t|0|||Dg-Azo1TFlz|runseung
soleus|runst|Bent-knee calf hold|Bend the knees, lift the heels, hold. 4 holds of 30 to 45 seconds.|Straightening the knees as it burns.|0|t|0|||DcPdjk7ks3E|gaingoat
pogo|spring|Pogo hops|Stiff ankles, quick contacts, 4 sets of 15 with full rest.|Bending the knees and turning it into a squat jump.|0|x|0|||Dd2BJ0ERHGF|benthebounce
box|spring|Box jump|Swing, jump, land softly in a half squat, stand, step down. 5 sets of 3.|Choosing a box so high that you land folded up.|0|x|0|||DgrIa-1O6iJ|wask_lifts
bound|spring|Bounds|Long running leaps, drive the knee, hang in the air. 4 sets of 6 on grass or track.|Doing these on concrete or with sore shins.|0|x|0|||DgrIa-1O6iJ|wask_lifts
lat1|spring|Skater jumps|Jump sideways, land on one leg, hold for a second. 4 sets of 6 on each side.|Letting the landing knee fall inwards.|0|x|0
jsq|spring|Jump squat|Half squat, jump tall, land quietly. 4 sets of 6.|Landing with straight legs.|0|x|0
tuck|spring|Tuck jump|Jump and bring the knees up to hip height. 4 sets of 5.|Dropping the chest to meet the knees.|0|x|0
inc|chest|Incline dumbbell press|Bench at about 30 degrees, elbows 45 degrees from the body. 3 sets of 8 to 12.|Setting the bench too steep, which makes it a shoulder press.|1|w|2|2|12
incb|chest|Incline barbell press|Lower to the top of the chest, press up and slightly back. 3 sets of 6 to 10.|Flaring the elbows straight out.|2|w|2|2.5|10
fly|chest|Low-to-high cable fly|Start low, sweep the hands up to eye level, squeeze. 3 sets of 12 to 15.|Bending the elbows and pressing.|1|w|2|1|15
bench|chest|Flat bench press|Shoulder blades squeezed together, bar to the lower chest. Heaviest set first, drop 5 kg a set.|Bouncing the bar.|2|w|2|2.5|10
pu|push|Push-up|One straight line from heels to head, elbows about 45 degrees out. 4 sets, stop 2 reps short of failure.|Hips sagging or the head dropping first.|1|r|0|||DbA7IfUy7V_|antus_jojo
dia|push|Diamond push-up|Hands together under the chest, elbows brush the ribs. 3 sets of 8 to 15.|Hands too far forward, under the face.|1|r|0
dpu|push|Decline push-up|Feet on a chair or bed. It puts more work on the upper chest. 3 sets of 8 to 15.|Sagging in the middle.|2|r|0
dand|push|Dand, the Hindu push-up|Start with hips high, sweep the chest low and forward, finish looking up, then push back. 3 sets of 10 to 20.|Rushing and skipping the low sweep.|2|r|0
arch|push|Archer push-up|Hands very wide. Lower towards one hand while the other arm stays straight. 3 sets of 4 to 8 on each side.|Twisting the hips.|2|r|0
pse|push|Pseudo planche push-up|Hands beside the lower ribs with fingers turned out, lean forward, stay forward all the way. 3 sets of 5 to 10.|Losing the lean as you press.|2|r|0
pike|push|Pike push-up|Hips high, lower the head in front of the hands. 3 sets of 6 to 12.|Lowering the head between the hands.|2|r|0
dips|push|Parallel bar dips|Lean forward a little, lower until the upper arm is level, press up. 3 sets of 8 to 15.|Dropping deep with loose shoulders.|2|r|1
pull|pull|Wide pull-up|Hands wider than the shoulders, chest to the bar, full hang below. 4 sets, stop one rep early.|Half reps and kicking.|2|r|1
chin|pull|Chin-up|Palms facing you, elbows drive down to the ribs. 4 sets.|Shrugging at the top.|2|r|1
scap|pull|Shoulder-blade pull|Hang with straight arms and pull only the shoulder blades down. 3 sets of 8 to 12.|Bending the elbows.|2|r|1
aus|pull|Australian row|Body straight under a low bar, pull the chest to it. 3 sets of 10 to 15.|Hips dropping.|1|r|1
apull|pull|Archer pull-up|Pull towards one hand while the other arm straightens. 3 sets of 3 to 5 on each side.|Swinging across instead of pulling.|2|r|1
super|back|Superman hold|Face down, hands by the hips, lift the chest and legs a little. 4 holds of 20 to 30 seconds.|Throwing the head back.|0|t|0
sglute|back|Single-leg glute bridge|One foot planted, the other leg long, lift the hips level. 3 sets of 10 on each leg.|One hip dropping.|0|r|0
birddog|back|Bird dog|On all fours, reach the opposite arm and leg, hold for 2 seconds. 3 sets of 8 on each side.|Rocking the hips.|1|r|0
pistol|legs|Pistol squat|One leg out in front, sit down slowly, stand. Use a chair behind you at first. 4 sets of 3 to 5 on each leg.|Heel lifting. Put a thin book under it until the ankle loosens.|0|r|0|||DWz1VhFiL33|calvisthenicss
lunge|legs|Reverse lunge|Step back, back knee just off the floor, push through the front heel. 3 sets of 12 on each leg.|Leaning on the back foot.|0|r|0
cossack|legs|Cossack squat|Wide stance, sit over one foot while the other leg stays straight. 3 sets of 8 on each side.|Heel coming up on the bent side.|0|r|0
nordic|legs|Nordic curl|Feet locked under something solid, lower as slowly as you can. 3 sets of 3 to 6. Catch yourself with your hands.|Folding at the hips.|2|r|0
scalf|legs|Single-leg calf raise|Full height, a second at the top, 3 seconds down. 3 sets of 15 on each leg.|Bouncing at the bottom.|0|r|0
hollow|core|Hollow body hold|Lower back pressed flat, shoulders and legs just off the floor. 4 holds of 20 to 40 seconds.|A gap under the lower back. Raise the legs until it closes.|0|t|0|||DgwCWXZAlia|petertheplanchehater4
dead2|core|Dead bug|Lower the opposite arm and leg slowly with the back flat. 3 sets of 8 on each side.|The back arching off the floor.|1|r|0
rcr|core|Reverse crunch|Curl the hips off the floor towards the ribs. 3 sets of 12 to 15.|Swinging the legs.|0|r|0
plank|core|Forearm plank|Elbows under the shoulders, squeeze the glutes. 3 holds of 60 to 120 seconds.|Hips too high or sagging.|1|t|0
splank|core|Side plank|Elbow under the shoulder, hips high, body in one line. 3 holds of 30 to 60 seconds on each side.|Rolling the chest towards the floor.|2|t|0
mclimb|core|Mountain climbers|Strong plank, quick knees to the chest. 4 rounds of 30 seconds.|Hips bouncing up.|1|x|0
bicy|core|Bicycle crunch|Opposite elbow and knee, slow, turning from the ribs. 3 sets of 15 on each side.|Pulling on the neck.|0|r|0
hang|core|Hanging knee raise|Curl the hips up, then lower without a swing. 3 sets of 10 to 15.|Swinging for momentum.|2|r|1
pall|core|Cable press-out|Stand side-on to the cable, press straight out, resist the turn. 3 holds of 20 seconds on each side.|Letting the hips turn.|1|t|2
revpl|core|Reverse plank|Hands behind, lift the hips into a straight line. 3 holds of 20 to 40 seconds.|Hips sinking.|2|t|0|||DZddbN_CRo-|squat_university
dflag|core|Dragon flag|Hold the bench behind your head, body straight, lower slowly. 3 sets of 3 to 6.|Bending at the hips.|2|r|2
lsit|skill|L-sit|Push the shoulders down and lift the legs. Start tucked. 6 holds of 10 seconds.|Shoulders shrugged up to the ears.|2|t|0|||DbDqUU8i-8K|amar.fitness777
crow2|skill|Crow pose|Knees on the backs of the arms, lean until the feet float. 6 tries of up to 20 seconds.|Looking down at the hands. Look ahead.|2|t|0
wplank|skill|Chest-to-wall handstand|Walk the feet up the wall and the hands closer. 4 holds of 20 to 40 seconds.|Arching the back.|2|t|0
hs|skill|Wall handstand|Kick up, heels on the wall, push tall through the shoulders. 5 holds of 20 to 40 seconds.|Bent elbows. Come down when they start to give.|2|t|0
hspu|skill|Handstand push-up|Against a wall, lower the head to a cushion, press. 4 sets of 2 to 5.|Dropping fast onto the head.|2|r|0
tplanche|skill|Tuck planche|Straight arms, knees tucked, shoulders well in front of the hands. 6 holds of 5 to 10 seconds.|Bending the elbows.|2|t|0
tfl|skill|Tuck front lever|Hang, tuck the knees, pull with straight arms until the back is level. 5 holds of 8 to 12 seconds.|Hips lower than the shoulders.|2|t|1
fl|skill|Front lever|Same as the tuck, with the body straight. 5 holds of 3 to 5 seconds.|Going to this before a solid 15-second tuck.|2|t|1
mu|skill|Muscle-up|Pull hard and high, lean over the bar, press out. 5 sets of 1 to 3.|One arm coming over first.|2|r|1
kip|skill|Kip-up|Rock back onto the shoulders, kick up and forward, land in a squat. 10 minutes on something soft.|Kicking straight up instead of forward.|2|x|0|||DWxL5JbCKnp|calvisthenicss
sbasic|rope|Two-foot basic|Wrists turn the rope, elbows close to the ribs. 10 minutes in blocks of 2.|Jumping high and landing on flat feet.|1|skip|0
sboxer|rope|Boxer step|Shift weight from foot to foot. 10 minutes at a pace you can hold.|Kicking the feet back into the rope.|1|skip|0
shigh|rope|High-knee skipping|Running on the spot with the rope. 8 rounds of 30 seconds on, 30 off.|Leaning back.|1|skip|0
sghost|rope|Skipping without a rope|Same bounce, arms still and relaxed. 8 rounds of 1 minute. Keeps your feet sharp while the shoulder rests.|Swinging the arms anyway.|0|x|0
heavy|rope|Heavy rope blocks|1 lb rope, 8 rounds of 1 minute with 45 seconds off.|Turning from the shoulders.|2|skip|0|||||sbasic
scross|trick|Criss-cross|Cross the arms low at the belly as the rope comes over, open on the next jump. 12 minutes.|Crossing high at the chest.|2|x|0
sdu|trick|Double-unders|One taller jump, two quick wrist turns. 10 sets of 10 to 30.|Tucking the knees. Jump straight.|2|skip|0
stu|trick|Triple-unders|High jump, three fast turns. 10 short sets with full rest.|Doing these tired.|2|skip|0
sghost2|trick|Footwork patterns without a rope|Side to side, front to back, heel taps. 6 rounds of 90 seconds.|Heavy heels.|0|x|0|||||dance
pdn|lat|Wide pulldown|Bar to the upper chest, elbows down and back. 3 sets of 8 to 12.|Leaning far back.|1|w|2|2.5|12
sap|lat|Straight-arm pulldown|Arms nearly straight, sweep the bar to the thighs. 3 sets of 12 to 15.|Bending the elbows.|1|w|2|1|15
crow|lat|One-arm cable row|Pull the elbow to the hip, not the hand to the chest. 3 sets of 10 to 12 on each side.|Twisting the body.|1|w|2|2.5|12
clr|delt|Cable side raise|Lead with the elbow, stop at shoulder height. 3 sets of 12 to 20 on each arm.|Shrugging.|1|w|2|1|20
dlr|delt|Dumbbell side raise|Slight lean, elbows soft, stop at shoulder height. 3 sets of 12 to 20.|Swinging the weights.|1|w|2|1|20
rear|delt|Rear-delt fly|Hinge forward, open the arms wide. 3 sets of 15, light.|Rowing with bent arms.|1|w|2|1|20
crw|row|Chest-supported row, light|Chest on the pad, squeeze the shoulder blades. 3 sets of 12 to 15, pain-free only.|Lifting the chest off the pad.|0|w|2|1|15
arow|row|Left-arm row|The left arm works and the right rests on the bench without pushing. 3 sets of 10.|Putting weight through the sore arm.|0|w|2|2|12
iso|rehab|Outward wall press|Elbow at your side, press the back of the hand into a wall. 5 holds of 30 seconds, no pain.|Pressing so hard that it hurts.|0|t|0
band|rehab|Band outward turn|Elbows tucked, pull the band apart slowly. 3 sets of 15.|Elbows drifting away from the ribs.|0|r|0
sca|rehab|Shoulder-blade squeeze|Arms low, draw the blades together for 3 seconds. 3 sets of 12.|Shrugging upwards.|0|r|0
p1|post|Chin tuck and upper-back arch|Sit tall and slide the chin straight back, 10 times. Then arch over the chair back, 10 times.|Tilting the head down instead of back.|0|x|0|||DTFjQWuEv_x|alex.d.libin
p2|post|Hip-flexor stretch|Half kneeling, squeeze the back glute, shift forward. 60 seconds on each side.|Arching the lower back.|0|x|0
p3|post|Wall slides|Back and arms on the wall, slide up and down. 2 sets of 10 without pain.|Ribs flaring off the wall.|1|x|0
catcow|post|Cat and cow|Round the back up, then let it sink. 10 slow breaths.|Moving only the neck.|1|x|0
r400|run|8 × 400 m|About 90 to 95 seconds each, 60 to 75 seconds of easy jog between.|Going out too fast on the first two.|0|run|0|||DesFaqNEgkJ|saved running plan|run
tempo|run|2 × 10 min tempo|About 4:10 to 4:25 per km with 2 minutes of jogging between. Hard but controlled.|Racing it.|0|run|0|||DesFaqNEgkJ|saved running plan|run
easy|run|30 min easy|Let heart rate decide, likely 5:10 to 5:40 per km. You can speak in sentences.|Turning it into a tempo run.|0|run|0|||||jog
fart|run|Fartlek: 10 × 1 min|1 minute fast, 1 minute easy. Pick landmarks and race yourself.|Walking the easy parts.|0|run|0|||||run
aswitch|drill|A-switch drill|Balance tall with one knee up, then switch fast. 2 sets of 6, then a stride.|Leaning back as the knee lifts.|0|x|0|||DYnSc7xzc1w|nkirknz
askip|drill|A-skips|Skip forward with a high knee and a quick foot under the hip. 3 × 20 m, then 2 strides.|Reaching the foot out in front.|0|x|0
combo|play|Build-up boxing combo|Double jab, cross, dip, cross, lead hook. Add one move each round. 5 × 2 minutes.|Hands dropping after each punch.|2|x|0|||DYfInEzRLMT|miri_boxing
foot|play|Boxing footwork|In, out, step to the side. Hands stay up but relaxed. 5 × 2 minutes.|Crossing the feet.|0|x|0
slip|play|Slip and roll rounds|Head movement only. 5 × 2 minutes.|Closing the eyes or looking down.|0|x|0|||DamCoexxeto|miri_boxing|w2
flow|play|Rope flow basics|Race and chase, matadors, dragon roll, sneaks. 3 minutes each.|Using the arms. Let the hips lead.|2|x|0|||DZ-NQtcx63S|cw__strength
dance|play|Shuffle or jumpstyle|Pick one saved tutorial and learn 8 counts.|Skipping the slow practice.|0|x|0
stepup|single|Step-up to knee drive|Whole foot on a 30 cm step, stand up through that heel, bring the other knee to hip height and pause. 3 sets of 8 on each leg, resting 90 seconds.|Pushing off the floor with the back foot.|0|r|0
stepdn|single|Slow step-down|Stand on a low step, take 3 seconds to bend one knee, touch the other heel to the floor, stand back up. 3 sets of 8 on each leg.|The standing knee falling inwards. Keep it over the second toe.|0|r|0
bulgb|single|Split squat, back foot raised|Back foot on a bench, hands on hips, drop straight down, push through the front heel. 3 sets of 8 to 12 on each leg.|Leaning on the back leg.|0|r|0
slrdl|hinge|Single-leg deadlift, no weight|Soft knee, push the hips back and let the back leg rise until your body is level, then squeeze the glute to stand. 3 sets of 8 on each leg. Arms hang and carry nothing.|The hip of the lifted leg rolling open.|0|r|0
dcalf|calves|Heel raise off a step|Ball of one foot on the step edge. Rise for 1 second, pause, take 3 seconds to sink below the step. 3 sets of 8 to 12 on each leg. Fingertips of the left hand on a wall if you wobble.|Bouncing out of the bottom.|0|r|0
ssol|calves|Bent-knee calf raise, one leg|Keep the knee bent about 30 degrees the whole time and lift the heel high. 3 sets of 10 to 12 on each leg. This is the soleus, the lower calf.|Straightening the knee to get higher.|0|r|0
dsrun|dshuf|Shuffle: running man|1: front foot lands flat as the other slides back. And: slide the front foot under you and lift the back knee. 2: other side. Count out loud for 2 minutes at the slow speed, then 4 rounds of 1 minute with music.|Hopping up and down. The standing foot slides.|0|x|0|||DVYZx7ACL3L|aylighiya
dstee|dshuf|Shuffle: T-step|The standing foot swivels toes out, toes in, and carries you sideways. The other knee lifts on 1 and 3 and the toe taps on 2 and 4. Then 5 to 8 the other way. 6 slow rounds, then add music.|Jumping sideways. All the travel comes from the swivel.|0|x|0
dskick|dshuf|Shuffle: T-step with a kick|The same swivel, with a low kick out to the side on 1, 3, 5 and 7. Learn the plain T-step first. 6 slow rounds, then add music.|Kicking high and losing the swivel.|0|x|0
da2|dama|Amapiano: side step with a dip|1: step right and sink. 2: bring the left toe in. 3: step left and sink. 4: bring the right toe in. Stay low for 2 minutes at the slow speed, then 4 rounds of 1 minute with music.|Standing tall between steps. The knees stay bent.|0|x|0|||DbLu3oNo1ue|blin.z206
daknee|dama|Amapiano: side step with a knee lift|1: step right and sink. 2: lift the left knee and curl the chest towards it. 3 and 4: other side. 6 slow rounds, then add music.|Leaning back as the knee comes up.|0|x|0
dakick|dama|Amapiano: low kick and drop|1: flick the right heel forward, low to the floor. 2: drop back onto both feet. 3 and 4: left. 6 slow rounds, then add music.|Locking the standing knee.|0|x|0
dhfeet|dhip|Hip hop: heel and toe swivel|1: toes out. 2: heels out, so the feet slide apart. 3: heels back in. 4: toes together. 2 minutes slowly, then 4 rounds of 1 minute with music.|Lifting the feet. One end of each foot always stays down.|0|x|0|||DZxbcjGpF1v|dyd_dance
dhkick|dhip|Hip hop: kick ball change|1: kick the right foot forward. And: step back onto the ball of that foot. 2: step onto the left. 8 slow rounds, then swap legs.|Putting the whole back foot down on "and".|0|x|0
dhvine|dhip|Hip hop: grapevine and tap|1: step right. 2: left crosses behind. 3: step right. 4: left taps. 5 to 8 going left. 6 slow rounds, then add a bounce and music.|Turning the hips to the side. Keep facing front.|0|x|0
djback|djump|Jumpstyle: toe-tap hops|Hop onto one foot and tap the other toe behind you, one tap on every count. 4 rounds of 30 seconds.|Landing with a straight knee.|0|x|0
djkick|djump|Jumpstyle: kick drill|A small hop on every count. Kick right on 1 and 2, left on 3 and 4. 4 rounds of 30 seconds, resting 30.|Kicking from the knee only. Swing the whole leg.|0|x|0
djbase|djump|Jumpstyle: basic step in six|1: left toe taps behind. 2: right toe taps behind. 3 and 4: kick right twice. 5: kick left. 6: land on both feet. Walk it slowly, then hop it, 6 rounds.|Rushing. Say all six counts out loud.|0|x|0|||DXLrPcACFSC|philipjumpstyle`;
export const E={};
for(const l of RAW.trim().split('\n')){const[id,s,n,how,bad,g,u,q,st,top,post,own,fig]=l.split('|').map(x=>x.trim());E[id]={id,s,n,how,bad,g:+g,u,q:+q,st:+st||0,top:+top||0,post,own,fig:fig||id}}
export const SL={warm:['Warm-up','wht'],anchor:['Heavy legs','red'],runst:['Runner legs','blk'],spring:['Spring','blue'],chest:['Upper chest','red'],lat:['Lats','red'],delt:['Side delts','red'],push:['Push','red'],pull:['Pull','red'],back:['Back line','red'],legs:['Legs','blk'],skill:['Skill','blue'],core:['Core','blk'],post:['Posture','wht'],run:['Run','blue'],play:['Play','red'],rehab:['Shoulder care','wht'],row:['Easy row','blk'],drill:['Run drills','wht'],rope:['Skipping','red'],trick:['Rope tricks','blue'],single:['Single-leg strength','red'],hinge:['Hamstrings and hips','blue'],calves:['Calves','blk'],dshuf:['Shuffle steps','red'],dama:['Amapiano steps','blk'],dhip:['Hip hop steps','blue'],djump:['Jumpstyle steps','red']};
// type: name, short name, how often it is suggested, blocks
export const T={
body:['Bodyweight','Bodyweight',3,[['warm',5],['push',12],['pull',12],['legs',10],['skill',9],['core',8],['post',4]]],
skip:['Skipping and skills','Skipping',3,[['warm',5],['rope',14],['trick',12],['skill',12],['core',10],['post',5]]],
legs:['Gym: legs','Gym legs',1,[['warm',5],['anchor',16],['runst',10],['spring',8],['delt',9],['core',6],['post',4]]],
upper:['Gym: upper body','Gym upper',1,[['warm',5],['chest',13],['lat',13],['delt',10],['skill',10],['post',5]]],
play:['Run and play','Run',2,[['drill',8],['run',30],['play',15],['post',5]]],
rleg:['Runner leg day','Runner legs',1,[['warm',5],['single',12],['single',12],['hinge',10],['calves',12],['spring',5],['post',4]]],
dance:['Dance steps','Dance',1,[['warm',5],['dshuf',13],['dama',12],['dhip',12],['djump',12],['post',5]]]};
// moves that also belong to a second group
export const ALSO={single:['pistol','lunge'],hinge:['sglute','hamb'],calves:['scalf','soleus']};
// a line under the session, with where the plan comes from
export const NOTE={rleg:'One leg at a time, and nothing to hold. Do this on a day without hard running. <a href="https://www.instagram.com/p/Dfzo55eq4sP/" target="_blank" rel="noopener">The saved reel</a> does not name its exercises in the caption, so this plan follows <a href="https://e3rehab.com/strength-training-for-runners/" target="_blank" rel="noopener">E3 Rehab</a> (3 sets of 6 to 12 on each leg) and <a href="https://www.running-physio.com/calf3/" target="_blank" rel="noopener">Running Physio</a> (straight-knee and bent-knee calf raises, 3 sets of 10).',
dance:'Figures play slowly here and show the count. Open one and turn off Slow for full speed. Learn each step without music first. Sources: <a href="https://www.melbourneshuffle.com.au/learn/" target="_blank" rel="noopener">Melbourne Shuffle Guide</a> and <a href="https://www.instructables.com/How-to-jumpstyle/" target="_blank" rel="noopener">the six-count jumpstyle basic</a>. The Amapiano and hip hop steps are simple versions, so watch a dancer for the style.'};
export const SHORT={body:['warm','push','pull','core'],skip:['warm','rope','trick'],legs:['warm','anchor','runst'],upper:['warm','chest','lat','delt'],play:['drill','run'],rleg:['warm','single','calves'],dance:['warm','dshuf','dhip']};
export const SORE={delt:'rehab',chest:'rehab',push:'rehab',lat:'row',pull:'back'};
// ladders: name, [exercise, what counts as passed]
export const LAD=[['Push',[['pu','25 clean reps'],['dia','15 reps'],['dpu','15 reps'],['arch','6 on each side'],['pse','10 reps']]],
['Pull',[['scap','12 reps'],['aus','15 reps'],['chin','10 reps'],['pull','12 reps'],['apull','5 on each side'],['mu','1 clean rep']]],
['Handstand',[['pike','12 reps'],['wplank','45 seconds'],['hs','45 seconds'],['hspu','5 reps']]],
['Planche',[['plank','2 minutes'],['crow2','30 seconds'],['tplanche','15 seconds']]],
['Front lever',[['hollow','45 seconds'],['tfl','15 seconds'],['fl','5 seconds']]],
['L-sit and dragon flag',[['rcr','20 reps'],['lsit','15 seconds, legs straight'],['dflag','5 slow reps']]],
['Single-leg strength',[['bws','30 reps'],['lunge','15 on each leg'],['cossack','10 on each side'],['pistol','5 on each leg'],['nordic','5 slow reps']]],
['Rope',[['sbasic','500 without a miss'],['sboxer','5 minutes'],['shigh','60 seconds'],['scross','20 in a row'],['sdu','50 in a row'],['stu','10 in a row']]]];
export const MU={quads:'front thighs',hams:'back thighs',glutes:'glutes',calves:'calves',adductors:'inner thighs',abs:'abs',obliques:'sides of the waist',lowback:'lower back',lats:'lats',traps:'upper back',chest:'chest',delts:'shoulders',biceps:'biceps',triceps:'triceps',forearms:'forearms'};
export const FOOD=[['egg','Egg, 1',6],['tofu','Tofu, 100 g',12],['paneer','Paneer, 100 g',18],['milk','Milk, 250 ml',8],['curd','Curd, 200 g',7],['scoop','Protein powder, 1 scoop',24],['soya','Soya chunks, 30 g dry',16],['dal','Dal, 1 katori',7],['rajma','Rajma or chana, 1 katori',9],['nuts','Peanuts, 30 g',8],['roti','Roti, 1',3],['rice','Rice, 1 katori',4]];
// stand-ins for a sore shoulder, not suggested once it is fine
export const REST=['sghost','sghost2','arow','crw','iso'];
