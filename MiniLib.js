//dH = D-Pad Horizontal   -1 = Left   0 = Middle   1 = Right
//dV = D-Pad Vertical     -1 = Down   0 = Middle   1 = Up
//bA = Button A            1 = Pressed   0 = Released

// Reserved Variables
// Functions: RN, DM, SR, SC, CM, RI, C2, C3
// Variables: dH, dV, bA, CC, MC

function ss(s,c,i){a=s.split('');a[i]=c;return a.join('')}
function r(){return Math.random()*9-5|0}

dH=dV=bA=0;onkeydown=onkeyup=function(e,k,K){k=e.keyCode;K=e.type[3]!='u';if(k==37)dH=-+K;if(k==39)dH=+K;if(k==40)dV=-+K;if(k==38)dV=+K;if(k==13)bA=+K};

function RN(n,x){return Math.random()*(x-n)-n+1|0;}

CC={};MC={};function DM(i,c,m){CC[i]=c;MC[i]=m;}

function SR(r,s){r=document.createElement('canvas');s=r.style;s.position='absolute';s.width='980px';s.height='650px';r.width=160;r.height=120;document.body.appendChild(r);return r;}

function SC(){return {w:400,h:240,F:90,x:0,y:0,z:0,m:[]};}

function CM(s,i,x,y,z,m){m={i:i,x:x|0,y:y|0,z:z|0};s.m.push(m);return m;}

function RI(c,r,t,x,y,m,i,k,A,B,C,D,E,F,U,V,W,X,Y,Z){t=r.getContext('2d');t.clearRect(0,0,r.width,r.height);c.m.sort(function(a,b){return b.z-a.z;});for(i in c.m){x=(r.width/c.w);y=(r.height/c.h);m=MC[c.m[i].i];A=m[0];B=m[1];C=m[2];D=m[3];E=m[4];F=m[5];for(var k=6;k<m.length;k+=4){U=((((A+c.m[i].x)*c.F)/(c.F+C+c.m[i].z))+(c.w/2))*x;V=((((B+c.m[i].y)*c.F)/(c.F+C+c.m[i].z))+(c.h/2))*y;W=((((D+c.m[i].x)*c.F)/(c.F+F+c.m[i].z))+(c.w/2))*x;X=((((E+c.m[i].y)*c.F)/(c.F+F+c.m[i].z))+(c.h/2))*y;Y=((((m[k]+c.m[i].x)*c.F)/(c.F+m[k+2]+c.m[i].z))+(c.w/2))*x;Z=((((m[k+1]+c.m[i].y)*c.F)/(c.F+m[k+2]+c.m[i].z))+(c.h/2))*y;t.beginPath();t.moveTo(U,V);t.lineTo(W,X);t.lineTo(Y,Z);t.fillStyle=m[k+3];t.fill();A=D;B=E;C=F;D=m[k];E=m[k+1];F=m[k+2];}}setTimeout(function(){RI(c,r);},0);}

function C3(a,b,A,B,s,p,n,x,O,P,Q,R,S,T,U,V,W,X,Y,Z,f){s=Math.sqrt;p=Math.pow;n=Math.min;x=Math.max;A=CC[a.i];B=CC[b.i];if((A.length==1)&&(B.length==1)){return (s(p((a.x-b.x),2)+p((a.y-b.y),2)+p((a.z-b.z),2))<=(A[0]+B[0]));}if((A.length==6)&&(B.length==6)){O=a.x+n(A[0],A[3]);P=a.y+n(A[1],A[4]);Q=a.z+n(A[2],A[5]);R=a.x+x(A[0],A[3]);S=a.y+x(A[1],A[4]);T=a.z+x(A[2],A[5]);U=b.x+n(B[0],B[3]);V=b.y+n(B[1],B[4]);W=b.z+n(B[2],B[5]);X=b.x+x(B[0],B[3]);Y=b.y+x(B[1],B[4]);Z=b.z+x(B[2],B[5]);return !(R<U||O>X||S<V||P>Y||T<W||Q>Z);}if(A.length==6){O=a.x+n(A[0],A[3]);P=a.y+n(A[1],A[4]);Q=a.z+n(A[2],A[5]);R=a.x+x(A[0],A[3]);S=a.y+x(A[1],A[4]);T=a.z+x(A[2],A[5]);U=B.x;V=B.y;W=B.z;X=B[0];}else{O=b.x+n(B[0],B[3]);P=m.y+n(B[1],B[4]);Q=m.z+n(B[2],B[5]);R=m.x+x(B[0],B[3]);S=m.y+x(B[1],B[4]);T=m.z+x(B[2],B[5]);U=a.x;V=a.y;W=a.z;X=A[0];}f=function(a,b,c){return s(p((a-U),2)+p((b-V),2)+p((c-W),2))<=X};return f(O,P,Q)||f(R,P,Q)||f(O,S,Q)||f(O,P,T)||f(R,S,Q)||f(O,S,T)||f(R,P,T)||f(R,S,T);}

function TS(t,s,c,T,S){T=document.createElement('div');T.innerHTML=t;S=T.style;S.fontSize=s+'em';S.color=c;S.position='absolute';T.g=function(){return [parseInt(S.left),parseInt(S.top)]};T.s=function(x,y){S.left=x+'px';S.top=y+'px'};document.body.appendChild(T);return T}

function C2(a,b){a=a.getBoundingClientRect();b=b.getBoundingClientRect();return !(a.bottom<b.top||a.top>b.bottom||a.right<b.left||a.left>b.right)}

