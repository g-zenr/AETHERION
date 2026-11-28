import { Application, Container, Graphics, Text } from 'pixi.js';
import type { RegionId } from './game/state';
import { REGIONS } from './game/state';

type World = { setRegion(region: RegionId): void; destroy(): void };

export async function createWorld(host: HTMLElement): Promise<World> {
  const app = new Application();
  await app.init({
    resizeTo: host, antialias: true, autoDensity: true,
    resolution: Math.min(2, window.devicePixelRatio || 1),
    background: '#0c1830',
  });
  host.appendChild(app.canvas);

  const scenery = new Container();
  const drifting = new Container();
  app.stage.addChild(scenery, drifting);
  const hero = new Container();
  const shadow = new Graphics().ellipse(0, 19, 14, 6).fill({ color: 0x000000, alpha: .35 });
  const cape = new Graphics().moveTo(-8, -5).lineTo(8, -5).lineTo(11, 15).lineTo(-11, 15).closePath().fill(0x224b70);
  const body = new Graphics().roundRect(-9, -14, 18, 24, 5).fill(0x2e87a2)
    .roundRect(-7, -24, 14, 15, 5).fill(0xe6ba82)
    .roundRect(-10, -28, 20, 9, 4).fill(0x19394e)
    .rect(10, -11, 3, 23).fill(0xe4d09d);
  hero.addChild(shadow, cape, body);
  drifting.addChild(hero);

  let currentRegion: RegionId = 'aureth';
  let time = 0;
  let destroyed = false;
  const held = new Set<string>();
  let moveTarget: { x: number; y: number } | null = null;
  let playerX = host.clientWidth / 2;
  let playerY = host.clientHeight * .73;
  const movementKeys = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);
  const editable = (target: EventTarget | null): boolean => {
    return target instanceof HTMLElement && (target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName));
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (editable(event.target)) return;
    const key = event.key.toLowerCase();
    if (movementKeys.has(key)) { held.add(key); event.preventDefault(); }
  };
  const onKeyUp = (event: KeyboardEvent): void => { held.delete(event.key.toLowerCase()); };
  const onBlur = (): void => { held.clear(); };
  const onMapTap = (event: PointerEvent): void => {
    const rect = app.canvas.getBoundingClientRect();
    moveTarget = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  app.canvas.addEventListener('pointerdown', onMapTap);

  const addTree = (x: number, y: number, size = 1): void => {
    const tree = new Graphics();
    tree.rect(x - 5 * size, y - 2 * size, 10 * size, 20 * size).fill(0x5e4930);
    tree.circle(x, y - 10 * size, 20 * size).fill(0x194f49);
    tree.circle(x + 9 * size, y - 19 * size, 14 * size).fill(0x2d6a53);
    tree.circle(x - 8 * size, y - 24 * size, 14 * size).fill(0x387457);
    scenery.addChild(tree);
  };
  const addBuilding = (x: number, y: number, color: number, label: string): void => {
    const g = new Graphics();
    g.roundRect(x, y, 106, 68, 4).fill(color);
    g.moveTo(x - 9, y + 3).lineTo(x + 53, y - 39).lineTo(x + 115, y + 3).closePath().fill(0x573e44);
    g.rect(x + 44, y + 29, 20, 39).fill(0x3b2c35);
    g.rect(x + 9, y + 18, 16, 20).fill(0xe9b760);
    scenery.addChild(g);
    scenery.addChild(new Text({ text: label, style: { fontFamily: 'Georgia', fontSize: 12, fontWeight: 'bold', fill: '#ffe4ad', stroke: { color: '#152235', width: 3 } }, x: x + 53, y: y + 78, anchor: .5 }));
  };

  function renderRegion(region: RegionId): void {
    currentRegion = region;
    scenery.removeChildren().forEach(child => child.destroy());
    const w = Math.max(360, host.clientWidth);
    const h = Math.max(320, host.clientHeight);
    const backdrop = new Graphics();
    const ground = region === 'aureth' ? 0x31554c : region === 'moonwood' ? 0x183d42 : 0x262b42;
    backdrop.rect(0, 0, w, h).fill(ground);
    const sky = region === 'crypt' ? 0x151627 : 0x19364a;
    backdrop.rect(0, 0, w, h * .29).fill(sky);
    backdrop.rect(0, h * .28, w, 3).fill({ color: 0xe2b86c, alpha: .2 });
    scenery.addChild(backdrop);
    const path = new Graphics().moveTo(w * .43, h * .35).lineTo(w * .58, h * .35)
      .lineTo(w * .84, h).lineTo(w * .17, h).closePath()
      .fill({ color: region === 'crypt' ? 0x545364 : 0x9b805a, alpha: .72 });
    scenery.addChild(path);
    for (let i = 0; i < 12; i += 1) {
      const x = ((i * 173 + 53) % Math.max(1, w - 30)) + 15;
      const y = h * .33 + ((i * 71 + 27) % Math.max(1, h * .58));
      if (region === 'crypt') {
        const stone = new Graphics().roundRect(x, y, 14, 27, 2).fill(0x5a6075)
          .rect(x - 3, y + 17, 20, 4).fill(0x434a5b);
        scenery.addChild(stone);
      } else if (region === 'moonwood' || i % 3 === 0) addTree(x, y, 1 + (i % 3) * .2);
    }
    if (region === 'aureth') {
      addBuilding(w * .12, h * .42, 0x786257, 'Guild Hall');
      addBuilding(w * .68 - 30, h * .42, 0x6a647e, 'Tarin’s Shop');
    }
    if (region === 'crypt') {
      scenery.addChild(new Graphics().roundRect(w * .4, h * .32, w * .2, h * .2, 12)
        .fill(0x161626).roundRect(w * .4 + 7, h * .32 + 7, w * .2 - 14, h * .2 - 7, 9)
        .stroke({ color: 0x9f83bf, width: 3 }));
    }
    const caption = new Text({
      text: REGIONS[region].name.toUpperCase(),
      style: { fontFamily: 'Georgia', fontSize: Math.min(30, w / 17), fontWeight: 'bold', fill: '#f6d59b', stroke: { color: '#162337', width: 4 } },
      x: w / 2, y: 24, anchor: { x: .5, y: 0 },
    });
    scenery.addChild(caption);
    playerX = w / 2;
    playerY = h * .73;
    hero.x = playerX;
    hero.y = playerY;
  }

  const tick = (ticker: { deltaTime: number }): void => {
    const step = Math.min(ticker.deltaTime, 2);
    time += step;
    const horiz = Number(held.has('d') || held.has('arrowright')) -
      Number(held.has('a') || held.has('arrowleft'));
    const vert = Number(held.has('s') || held.has('arrowdown')) -
      Number(held.has('w') || held.has('arrowup'));
    let vx = horiz, vy = vert;
    if (vx !== 0 || vy !== 0) moveTarget = null;
    else if (moveTarget) {
      const dx = moveTarget.x - playerX, dy = moveTarget.y - playerY;
      const distance = Math.hypot(dx, dy);
      if (distance < 4) moveTarget = null;
      else { vx = dx / distance; vy = dy / distance; }
    }
    const magnitude = Math.hypot(vx, vy) || 1;
    playerX = Math.max(18, Math.min(host.clientWidth - 18, playerX + vx / magnitude * 2.8 * step));
    playerY = Math.max(host.clientHeight * .33, Math.min(host.clientHeight - 24, playerY + vy / magnitude * 2.8 * step));
    hero.x = playerX;
    hero.y = playerY + Math.sin(time * .045) * (vx || vy ? 2.5 : 1.0);
    hero.rotation = Math.sin(time * .025) * .02;
  };
  app.ticker.add(tick);
  renderRegion(currentRegion);
  return {
    setRegion(region) { if (!destroyed) renderRegion(region); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      app.ticker.remove(tick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      app.canvas.removeEventListener('pointerdown', onMapTap);
      app.destroy(true, { children: true });
    },
  };
}
