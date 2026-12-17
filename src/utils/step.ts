import { test } from '@playwright/test';

/** Named, boxed test step: failures point at the calling line, not inside the helper. */
export const step = <T>(title: string, body: () => Promise<T>): Promise<T> =>
  test.step(title, body, { box: true });
