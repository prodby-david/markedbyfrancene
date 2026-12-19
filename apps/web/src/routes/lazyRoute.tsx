import { Suspense, lazy } from 'react';
import type { ComponentType } from 'react';

export function createLazyPage<TModule>(
  load: () => Promise<TModule>,
  pick: (mod: TModule) => ComponentType,
  Fallback: ComponentType,
) {
  const LazyComponent = lazy(async () => ({
    default: pick(await load()),
  }));

  function LazyRouteElement() {
    return (
      <Suspense fallback={<Fallback />}>
        <LazyComponent />
      </Suspense>
    );
  }

  return {
    Component: LazyRouteElement,
    HydrateFallback: Fallback,
  };
}
