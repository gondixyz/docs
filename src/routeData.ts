import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

/** Whether a page documents one API operation. */
export const isOperation = (id: string) => /reference\//.test(id);

/** The code of an operation's page takes the place of its table of contents. */
export const onRequest = defineRouteMiddleware(({ locals }) => {
  if (isOperation(locals.starlightRoute.id)) locals.starlightRoute.toc = undefined;
});
