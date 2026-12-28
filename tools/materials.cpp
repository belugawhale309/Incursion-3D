// Height and albedo fields for Incursion. Run in the project root with g++ -O3 -ffast-math -fopenmp.
#include <cmath>
#include <algorithm>
#include <random>
#include <vector>
#include <cstdio>
#include <string>
using namespace std;
using byte_t=unsigned char;
constexpr double pi=3.141592653589793;
struct V{
 double x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(double f)const{return {x*f,y*f,z*f};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V norm()const{return *this*(1/sqrt(max(dot(*this),1e-15)));}
};
double sat(double f){return min(1.,max(0.,f));}
double sm(double a){a=sat(a);return a*a*(3-2*a);}
V mix(V a,V b,double f){return a+(b-a)*sat(f);}
unsigned int h(unsigned int x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
double hash1(unsigned int x){return (double)h(x)*(1./2147483648.)-1;}
double noise(V p){
 int i=floor(p.x),j=floor(p.y),k=floor(p.z);
 double x=sm(p.x-i),y=sm(p.y-j),z=sm(p.z-k);
 auto sample=[&](int j,int k){unsigned u=i+j*65537u+k*18473659u;return hash1(u)*(1-x)+hash1(u+1)*x;};
 return ((1-y)*sample(j,k)+y*sample(j+1,k))*(1-z)+((1-y)*sample(j,k+1)+y*sample(j+1,k+1))*z;
}
double fb(V p,int m=7,double persistence=.55){
 double a=.65,n=0;for(int i=0;i<m;i++){n+=a*noise(p);p=V{p.y+7.26,p.z+1.12,p.x+1.65}*2.07;a*=persistence;}return n;
}
double sq(double x){return x*x;}
V sky(V p,unsigned seed){
 V w=p+V{fb(p*5,6),fb(p*6,5),fb(p*5.12,6)}*.067;
 double dust=fb(w*18,8,.66),mist=fb(w*5,7,.67);
 double band=exp(-3*abs(w.y-.33*w.x+.03+.055*mist)),sp=exp(-16*abs(w.y-.33*w.x+.03+.055*mist));
 double ff=sat(.49+fb((w+V{1.6,0,0})*6)*.75);
 V base=mix({17,45,92},{107,54,30},sm(ff+.3*p.x));
 double fog=exp(-abs(dust-.07)*1.9)*(.75*band+.32*sp)*pow(max(0.,mist*.87+.56),2);
 double dark=sm(.63+fb((p+V{5,1,0})*29,6,.72));
 double fil=pow(max(0.,1-abs(fb(w*16,7,.68))*.8),4)*.08;
 double grain=hash1(seed)*1.7;
 return V{3.2+grain,5.3+grain,11+grain}+(base+V{14,16,25}*dark)*((fog*(.30+.45*dark)+band*fil)*.75+.04*band)+V{5,7,20}*pow(sat(.34+fb(p*4,5)),2);
}
V gas(V p,unsigned seed){
 double v=p.y;
 V a=V{.45*p.x,.9*p.y,.45*p.z};
 double t=fb(a*23,6,.54);
 double w=v+.026*fb(a*14,7)+.003*t;
 auto storm=[&](double x,double y,double z,double k){
   double dx=(p.x-x)*.68,dy=(w-y),dz=(p.z-z)*.65;
   double d=sqrt(dx*dx+dy*dy+dz*dz)*k;
   if(d<2.4)w+=.11*sin(atan2(dy,dx)+3*d+.4*t)*exp(-d*d*.9);
 };
 storm(0,.13,1,9);storm(-.6,-.42,.66,13); storm(.6,.53,-.6,17);
 double n=fb({w*21,3.1,2},7,.54)+.17*fb({w*130,2.1,4},4)+.1*t;
 double y=.65+.18*cos(w*14-.35)+.10*sin(w*40)+.49*n;
 return mix(mix({51,38,39},{180,117,78},y*1.65),{250,223,186},(y-.49)*1.7)+V{7,7,6}*hash1(seed)+V{27,35,39}*abs(v);
}
V stone(V p,unsigned seed,int mode){
 V w=p+V{fb(p*6),fb(p*8),fb(p*4)}*.052;
 double r=fb(p*6,7,.66),m=fb(w*4.2,9,.67),f=fb(p*100,5,.63);
 double h=fb(w*32,6,.65);double d=hash1(seed);
 double y=.46+m*.49+r*.18+h*.16+f*.11+d*.06;
 if(mode==1){
  double l=abs(m*.76+fb(w*9,8,.64)*.2);
  double lum=sat(.7+h*.5+r*.54);
  return mix({18,18,25},{175,112,83},y)*.57+V{255,60,5}*(exp(-l*26)*lum)+V{255,180,45}*(exp(-l*88)*lum);
 }
 if(mode==2)return mix(mix({13,41,85},{60,148,178},y*1.9),{227,247,255},(y-.47)*1.76+abs(p.y)*.24)+V{42,38,20}*exp(-abs(m+.05)*28);
 if(mode==3)return mix(mix({37,20,22},{149,56,31},y*2),{242,171,108},(y-.4)*1.56)+V{75,96,133}*sm((abs(p.y)+m*.065-.88)*14);
 return mix({29,27,26},{192,182,172},y)+V{1,4,8}*h;
}
void write(string name,int W,int H,vector<V>&o){
 FILE*f=fopen(("../"+name+".rgb").c_str(),"wb");
 for(auto c:o){byte_t b[3];int j=0;for(double v:{c.x,c.y,c.z})b[j++]=byte_t(min(255.,max(0.,v+.5)));fwrite(b,3,1,f);}fclose(f);
}
void make(string name,int mode,int W){
 int H=W/2;vector<V> o(W*H);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++){
   double v=(.5-(j+.5)/H)*pi;
   for(int i=0;i<W;i++){
    double u=((i+.5)/W-.5)*2*pi;
    V p={sin(u)*cos(v),sin(v),cos(u)*cos(v)};
    unsigned k=j*W+i;o[k]=mode==-1?sky(p,k):mode==4?gas(p,k):stone(p,k,mode);
   }
 }
 mt19937 gen(74256);
 auto rand=[&](){return gen()/4294967296.;};
 if(mode==-1){
  for(int st=0;st<165000;st++){
    double a=rand()*W,b=acos(rand()*2-1)*H/pi;
    double bri=.046+pow(rand(),8)*.57;
    if(rand()<.015)bri*=2.5;
    V color=mix({153,190,255},{255,254,246},rand()); if(rand()<.18)color={255,193,149};
    int w=bri>.69?13:2;
    for(int y=max(0,(int)b-w);y<=min(H-1,(int)b+w);y++)for(int x=(int)a-w;x<=(int)a+w;x++){
     double r=sq(x-a)+sq(y-b);
     V& dst=o[y*W+(x+W)%W];
     dst=dst+color*(bri*(exp(-r/(.32+bri*.91))+.21*bri*exp(-sqrt(r)*.74)+.016*sq(bri)*exp(-r/51)));
    }
  }
 }
 if(mode==0||mode==3)for(int i=0;i<24000;i++){
  double x0=rand()*W,y0=acos(rand()*2-1)*H/pi,rad=1+pow(rand(),15)*pow(rand(),3)*W*.037;
  double st=rand()*(mode==0?.85:.3),xs=max(.09,sin(y0*pi/H));
  for(int y=max(0,(int)(y0-rad*1.52));y<min(H,(int)(y0+rad*1.52+1));y++)for(int x=x0-rad*1.52/xs;x<x0+rad*1.52/xs;x++){
    double a=(x-x0)*xs/rad,b=(y-y0)/rad,r=sqrt(a*a+b*b)+.065*noise({a*5,b*5,x0});if(r>1.44)continue;
    V& dst=o[y*W+(x+W)%W];
    double v=(-.13*sm((1.-r)*8)+.74*exp(-sq((r-.98)*9))-.23*exp(-sq((r-.82)*12))+(a+b)*(.97*exp(-sq((r-.76)*5.9))-.7*exp(-sq((r-1.11)*7))));
    dst=dst*(1+st*v);
  }
 }
 write(name,W,H,o);
}
int main(){make("gas",4,1536);make("basalt",0,1536);make("magma",1,1536);make("ice",2,1536);make("desert",3,1536);make("veil",-1,4096);}
