import type { UIKit, UIKitMLAsset, World } from '@iwsdk/core';

/** Looks up elements of a placed UIKitML panel and wires click handlers that clean up with the system. */
export function bindPanel(world: World, nodeId: string, cleanup: (() => void)[]) {
  const panel = world.getSceneObject<UIKitMLAsset>(nodeId);
  const el = (id: string) => panel?.getElementById(id) as UIKit.Text | undefined;
  const on = (id: string, fn: () => void) => {
    const node = el(id);
    if (!node) return;
    node.name = id;
    node.addEventListener('click', fn);
    cleanup.push(() => node.removeEventListener('click', fn));
  };
  return { panel, el, on };
}
