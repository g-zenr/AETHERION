#include "aetherion/rules.hpp"
#ifdef NDEBUG
#undef NDEBUG
#endif
#include <cassert>
#include <cstdint>
#include <iostream>
int main(){
 using namespace aetherion;
 assert(xp_for_level(-1)==100);
 assert(xp_for_level(1)==100);
 assert(xp_for_level(2)>xp_for_level(1));
 assert(xp_for_level(101)==xp_for_level(100));
 assert(apply_damage(100,20,5)==85);
 assert(apply_damage(5,100,0)==0);
 assert(apply_damage(100,0,4)==100);
 assert(apply_damage(100,10,100)==99);
 assert(apply_damage(-4,10,0)==0);
 RandomStream a(2026),b(2026),c(2027);
 bool diverged=false;
 for(int i=0;i<1000;i++){
   auto x=a.next();auto y=b.next();assert(x==y);
   if(x!=c.next())diverged=true;
   assert(a.range(1)==0);assert(b.range(1)==0);
   assert(a.range(7)<7);assert(b.range(7)<7);
 }
 assert(diverged);assert(a.range(0)==0);
 std::cout<<"Native rules passed\n";
}
