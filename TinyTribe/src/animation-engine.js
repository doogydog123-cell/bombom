(function(root){'use strict';
class Animator {
 constructor(data,id='0',clip='stand'){this.data=data;this.id=id;this.clip=clip;this.elapsed=0;this.speed=1;this.paused=false;this.flip=false;this.validate(id,clip);}
 validate(id,clip){if(!Object.hasOwn(this.data.characters,id)||!Object.hasOwn(this.data.clips,clip))throw new RangeError('Unknown character/clip');}
 select(id,clip){this.validate(id,clip);this.id=id;this.clip=clip;this.elapsed=0;return this;}
 setSpeed(speed){if(!Number.isFinite(speed)||speed<=0)throw new RangeError('Invalid speed');this.speed=speed;return this;}
 advance(ms){if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid delta');if(!this.paused){const c=this.data.clips[this.clip];if(c.frameSeconds){const duration=c.frameSeconds*1000*c.sequence.length;this.elapsed=c.loop?(this.elapsed+ms*this.speed)%duration:Math.min(duration,this.elapsed+ms*this.speed);}}return this.frame();}
 step(n=1){const c=this.data.clips[this.clip];if(c.frameSeconds){let i=this.sequenceIndex();i=((i+n)%c.sequence.length+c.sequence.length)%c.sequence.length;this.elapsed=i*c.frameSeconds*1000;}return this.frame();}
 // True exactly when this advance crosses the selected frame's start. No elapsed-time backlog.
 crossesFrame(ms,index){if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid delta');const c=this.data.clips[this.clip];if(this.paused||!c.frameSeconds||!Number.isInteger(index)||index<0||index>=c.sequence.length||ms===0)return false;const duration=c.frameSeconds*1000*c.sequence.length,at=index*c.frameSeconds*1000,end=this.elapsed+ms*this.speed,eps=1e-7;if(!c.loop)return this.elapsed+eps<at&&end+eps>=at;return Math.floor((end-at+eps)/duration)>Math.floor((this.elapsed-at+eps)/duration);}
 sequenceIndex(){const c=this.data.clips[this.clip];if(!c.frameSeconds)return 0;const i=Math.floor(this.elapsed/(c.frameSeconds*1000)+1e-9);return c.loop?i%c.sequence.length:Math.min(i,c.sequence.length-1);}
 frame(){const c=this.data.clips[this.clip];return this.data.characters[this.id].frames[c.sequence[this.sequenceIndex()]];}
 draw(ctx,image,x,y,scale=1){const f=this.frame();if(!image)return false;ctx.save();ctx.translate(x,y);ctx.scale(this.flip?-scale:scale,scale);ctx.drawImage(image,f.offset[0]-f.canvas[0]/2,f.offset[1]-f.canvas[1],f.width,f.height);ctx.restore();return true;}
}
root.TinyAnimator=Animator;if(typeof module!=='undefined'&&module.exports)module.exports=Animator;
})(globalThis);
