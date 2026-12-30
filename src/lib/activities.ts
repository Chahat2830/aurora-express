export type Activity={id:string;label:string;icon:string;description:string;action:string;reward:string;x:number;z:number;seconds:number};
const a=(id:string,label:string,icon:string,description:string,action:string,reward:string,x:number,z:number,seconds=12):Activity=>({id,label,icon,description,action,reward,x,z,seconds});
export const activities:Record<string,Activity[]>={
 france:[
 a("wheel","Grand Paris observation wheel","🎡","Take a full ride in a glass gondola, with the Seine and sparkling Eiffel Tower beneath you.","Ride the grand wheel","Paris from the sky",6,10,24),
 a("cruise","Seine dinner cruise","🚢","Board a warm, glass-sided riverboat. Sail past Parisian bridges, illuminated banks and the Eiffel Tower.","Board our river cruise","Midnight on the Seine",-3.8,-13,26),
 a("tower","Eiffel Tower · 360° overlook","🗼","Circle all the way around the tower, from its golden arches to its glowing summit. Capture the city from every angle.","Take the panoramic tour","Golden Paris",2,-17,23)],
 germany:[
 a("santa","Meet Santa Claus","🎅","Santa is waiting with a little surprise for the two of you.","Open Santa’s gift","Santa's blessing",2,-2,8),
 a("workshop","Toy workshop","🪆","Watch a wooden Christmas toy appear at the workshop bench.","Make our toy","Handmade treasure",4,-16,8),
 a("carousel","Grand Christmas carousel","🎠","Ride an ornate, gently revolving carousel with hand-carved horses, rising seats and warm fairy lights.","Ride the carousel","Christmas magic",-2,10,22),
 a("spa","Outdoor winter hot spring","♨️","Soak in a private wooden hot tub, with steam, snowfall, candles and a cosy Alpine-style courtyard.","Relax in the hot spring","A warm winter memory",-3,-7,20)],
 switzerland:[
 a("cable","Glass Alpine cable car · 360°","🚡","Ascend in a panoramic cabin as complete circles of snowy peaks, glowing ski trails and mountain villages open around you.","Take the panoramic cable car","Above the Alps",-8,-15,27),
 a("snowman","Build a snowman","⛄","Put together three snowballs, a carrot nose and a scarf.","Build our snowman","Snow day",2,9,8),
 a("alps","Mountain overlook · 360°","🏔️","Fly in a full circle above decorated ridges and a blue alpine lake, with a view in every direction.","Admire the mountains","Mountain memories",1,-17,22),
 a("tubing","Alpine snow tubing","🛟","Slide down a winding, light-lined snow course on a colourful snow tube.","Slide down together","Alpine adventure",-3.2,-6,19)],
 austria:[
 a("bells","Ring the golden bells","🔔","Hear the bells of the golden square and watch their lights shimmer.","Ring the bells","Vienna chimes",0,2,10),
 a("skate","Palace ice skating","⛸️","Glide around a luminous outdoor rink framed by a grand Vienna-inspired palace.","Skate together","Winter waltz",1,10,20),
 a("waltz","Golden palace light show","✨","Circle the palace plaza as golden, pink and blue lights flow across the architecture and fountain.","Watch the light show","Golden Vienna",1,-15,20),
 a("ballroom","Viennese royal ballroom","💃","Enter an elegant candlelit hall with chandeliers, gilded mirrors and a sweeping waltz-like camera ride.","Dance together","Our Viennese waltz",-3,-7,22)],
 sweden:[
 a("husky","Meet the huskies","🐕","Come close to a friendly winter dog and watch it wag its tail.","Pet the husky","Paws in the snow",3,5,8),
 a("sled","Reindeer sleigh ride","🛷","Glide through the snowy old town with a sleigh ahead.","Ride the sleigh","Nordic adventure",5,-4,12),
 a("icehotel","Swedish ice hotel","🧊","Explore a glowing blue ice suite, carved arches, frozen sculptures and a sparkling winter throne.","Enter the ice hotel","A kingdom of ice",8,8,21),
 a("snowmobile","Nordic snowmobile safari","🏍️","Ride a snowmobile through a snowy pine forest along a glowing winding trail.","Ride through the snow","Nordic winter safari",-3.4,-8,22)],
 finland:[
 a("arctic","Cross the Arctic Circle","🧭","Step through the illuminated Arctic gateway together.","Cross the Arctic Circle","Arctic explorers",0,1,10),
 a("igloo","Glass igloo","🌌","Look up through a sparkling glass dome into the aurora.","Enter the glass igloo","Under the northern lights",7,10,15),
 a("snowwalk","Starlit snow trail","🌲","Follow a quiet path of little lanterns through the snowy forest.","Walk under the stars","Lapland magic",2,-17,12),
 a("helicopter","Aurora helicopter flight","🚁","Lift off above Lapland’s forests, frozen lakes, Santa’s village and our little snow house. Fly beneath the northern lights with panoramic aerial views.","Take our helicopter flight","A sky full of dreams",-3,-9,28)]
};
export const trainActivities:Activity[]=[
 a("train-view","Panoramic window","🪟","Sit back and watch the changing winter landscapes from the window.","Enjoy the view","A window to winter",0,1,10),
 a("train-suite","Private first-class suite","🛋️","Explore the velvet lounge, warm reading lamps and private bed.","Take a quiet moment","First-class comfort",0,-5.9,8)
];
export const cabinActivities:Activity[]=[
 a("cabin-aurora","Glass roof lounge","🌌","Relax under the glass roof and look straight up into the northern lights.","Watch the aurora","Our private sky",0,-5.7,12),
 a("cabin-fire","Fireplace","🔥","Warm up beside the glowing fireplace and watch the flames.","Relax by the fire","Home together",-2.5,-2.4,8),
 a("helicopter","Private aurora helicopter flight","🚁","Take one last aerial adventure above the snowy village before the proposal.","Fly above Lapland","One last adventure",1.4,-4.2,28)
];
export const forScene=(kind:string,id?:string)=>kind==="market"?activities[id||""]||[]:kind==="train"?trainActivities:kind==="cabin"?cabinActivities:[];
