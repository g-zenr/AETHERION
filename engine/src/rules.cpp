#include "aetherion/rules.hpp"
#include <algorithm>
#include <cmath>
#ifdef __EMSCRIPTEN__
#include <emscripten/bind.h>
#endif
namespace aetherion {
int xp_for_level(int level){return static_cast<int>(std::floor(100.0*std::pow(std::clamp(level,1,100),1.45)));}
int apply_damage(int hp,int raw,int defense){
 if(hp<=0||raw<=0)return std::max(0,hp);
 return std::max(0,hp-std::max(1,raw-std::max(0,defense)));
}
std::uint32_t RandomStream::next(){
 state^=state<<13;state^=state>>17;state^=state<<5;return state;
}
std::uint32_t RandomStream::range(std::uint32_t bound){
 if(bound==0)return 0;
 const std::uint32_t threshold=static_cast<std::uint32_t>(-bound)%bound;
 while(true){auto sample=next();if(sample>=threshold)return sample%bound;}
}
}
#ifdef __EMSCRIPTEN__
EMSCRIPTEN_BINDINGS(aetherion_rules){
 emscripten::function("xpForLevel",&aetherion::xp_for_level);
 emscripten::function("applyDamage",&aetherion::apply_damage);
}
#endif
