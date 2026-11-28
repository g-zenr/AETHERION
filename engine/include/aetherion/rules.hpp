#pragma once
#include <cstdint>
namespace aetherion {
int xp_for_level(int level);
int apply_damage(int health,int raw_damage,int defense);
struct RandomStream {
  std::uint32_t state;
  explicit RandomStream(std::uint32_t seed):state(seed?seed:0x9E3779B9u){}
  std::uint32_t next();
  std::uint32_t range(std::uint32_t upper_exclusive);
};
}
