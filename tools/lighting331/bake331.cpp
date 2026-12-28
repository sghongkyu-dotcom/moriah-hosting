#include <cstdio>
#include <cmath>
#include <algorithm>
using namespace std;
constexpr int X=320,Z=128,Y=24,N=X*Z*Y;
struct RGB{float r,g,b;
 RGB operator+(RGB c)const{return {r+c.r,g+c.g,b+c.b};}
 RGB operator*(float t)const{return {r*t,g*t,b*t};}
 RGB operator*(RGB c)const{return {r*c.r,g*c.g,b*c.b};}
};
RGB paint[N],flux[N],nextFlux[N],sum[N];bool solid[N];float sky[N];
int id(int x,int z,int y){return (y*Z+z)*X+x;}
int main(){
 float a,b,c,d,e,f,r,g,h;
 while(scanf("%f%f%f%f%f%f%f%f%f",&a,&b,&c,&d,&e,&f,&r,&g,&h)==9){
 for(int x=max(0,int((a+320)/2));x<min(X,int(ceil((c+320)/2)));x++)
 for(int z=max(0,int((b+128)/2));z<min(Z,int(ceil((d+128)/2)));z++){
 float base=-.75f+.06f*(7.5f-(2*x-319));
 for(int y=max(0,int((e-base+10)/2));y<min(Y,int(ceil((f-base+10)/2)));y++){
 int k=id(x,z,y);solid[k]=true;paint[k]={.23f+.45f*r,.23f+.45f*g,.23f+.45f*h};
 }}}
 const int dirs[]={1,-1,X,-X,X*Z,-X*Z};
 for(int x=1;x<X-1;x++)for(int z=1;z<Z-1;z++)for(int y=1;y<Y-1;y++){
 int k=id(x,z,y);float open=0;
 for(int i=0;i<12;i++){
 float t=i*.523599f,vis=1;
 for(int j=1;j<=9&&y+j<Y;j++){
 int u=x+int(roundf(j*cosf(t))),v=z+int(roundf(j*sinf(t)));
 if(u<0||u>=X||v<0||v>=Z)break;
 if(solid[id(u,v,y+j)]){vis=0;break;}}
 open+=vis/12;}
 sky[k]=open;
 if(solid[k]||y==4)flux[k]=(solid[k]?paint[k]:RGB{.36,.35,.33})*RGB{1,.92,.79}*(.12f+.88f*open);
 }
 for(int pass=0;pass<5;pass++){
 for(int y=1;y<Y-1;y++)for(int z=1;z<Z-1;z++)for(int x=1;x<X-1;x++){
 int k=id(x,z,y);RGB incoming{};
 for(int step:dirs)incoming=incoming+flux[k+step]*(1.f/6);
 nextFlux[k]=incoming*(solid[k]?paint[k]:RGB{.84,.84,.84});
 sum[k]=sum[k]+incoming;
 }swap(flux,nextFlux);}
 FILE* out=fopen("assets/gi331.bin","wb");
 for(int k=0;k<N;k++)for(float n:{sum[k].r,sum[k].g,sum[k].b,sky[k]})fputc(int(255*clamp(n,0.f,1.f)),out);
 fclose(out);
}
