import { $, clamp, icon } from './data.js';
import { active } from './ui.js';
import { save } from './main.js';

let audio,playing=false,timer,beat=0,master;
function tone(freq,when=0,len=.35,gain=.055){
 if(!playing)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+when;
 o.type='sine';o.frequency.value=freq;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g).connect(master);o.start(t);o.stop(t+len+.05);
}
function melody(){
 const chord=[[50,57,60,64,65],[43,55,59,62,69],[48,55,59,62,64],[45,52,55,60,64]][Math.floor(beat/8)%4];
 const hz=n=>440*2**((n-69)/12);
 if(!(beat%8))chord.forEach((n,i)=>tone(hz(n),.12*i,4.5,.039));
 if(beat%3!==1)tone(hz(chord[[3,4,2,3,1,3,2,4][beat%8]]+12),0,2,.021);
 beat++;
}
let noiseBuffer,lastRustle=-1;
function brushNoise(length,action){
 const t=audio.currentTime;
 if(length<1.2||t-lastRustle<.052)return;
 lastRustle=t;
 if(!noiseBuffer){
  noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.32),audio.sampleRate);
  const data=noiseBuffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const pencil=[5,7,15].includes(action.id),spray=action.point===2;
 const level=clamp(length/28,.15,1)*(spray?.078:pencil?.04:.055);
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
 source.buffer=noiseBuffer;filter.type='bandpass';filter.Q.value=spray?.58:1.2;
 filter.frequency.value=(spray?5800:pencil?2100:action.id===8?590:1120)*(1+Math.min(length*.009,.45));
 gain.gain.setValueAtTime(.00001,t);gain.gain.linearRampToValueAtTime(level,t+.013);
 gain.gain.exponentialRampToValueAtTime(.00001,t+.127);
 source.connect(filter).connect(gain).connect(master);source.start(t,Math.random()*.1,.14)
}
function footfall(step){
 if(!playing)return;
 const level=save.shop.floor?.039:.066;
 tone(step%2?107:124,0,.094,level);
 tone(280+step%3*22,.025,.074,.013)
}
function doorChime(){
 for(const [i,hz] of [1174,1568,2093].entries())tone(hz,i*.079,.78,.024/(1+i))
}

export function initAudioControls(){
$('#salonMusic').onclick=()=>$('#music').click();
$('#music').onclick=()=>{
 if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination)}
 playing=!playing;
 if(playing){audio.resume();master.gain.value=.76;melody();timer=setInterval(melody,540)}
 else{master.gain.value=0;clearInterval(timer)}
 for(const button of [$('#music'),$('#salonMusic')]){button.innerHTML=icon(playing?'music':'muted');active(button,playing)}
};
}

export { playing, tone, melody, brushNoise, footfall, doorChime };
