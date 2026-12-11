import type { StarlightRouteData } from '@astrojs/starlight/route-data';

type SidebarEntries = StarlightRouteData['sidebar'];

/** The sidebar groups around the current page, outermost first; empty when it is in none. */
export const sidebarTrail = (entries: SidebarEntries): string[] => find(entries) ?? [];

const find = (entries: SidebarEntries): string[] | undefined => {
  for (const entry of entries) {
    if (entry.type === 'link') {
      if (entry.isCurrent) return [];
    } else {
      const inner = find(entry.entries);
      if (inner) return [entry.label, ...inner];
    }
  }
};
