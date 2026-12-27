"use strict";
ClawPack.keys=["bear", "rabbit", "panda", "cat", "mochi", "frog"];
ClawPack.files=edition=>[
 "assets/plush/common.js","assets/plush/geometry.js",
 ...ClawPack.keys.map(key=>"assets/plush/"+key+".js"),
 "assets/layouts/"+edition+".js",
 ...(edition==="Extended"?["assets/plush/extra.js","assets/models/teddy.glb.js","assets/models/shark.glb.js","game/glb.js"]:[])
];
