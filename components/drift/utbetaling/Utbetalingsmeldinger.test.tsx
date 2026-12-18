import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Utbetalingsmeldinger } from './Utbetalingsmeldinger';

vi.mock('lib/clientApi', () => ({ hentUtbetalingsmeldinger: vi.fn() }));

describe('Utbetalingsmeldinger', () => {
  it('viser søkeskjema og venter på søk på den separate driftssiden', () => {
    const markup = renderToStaticMarkup(<Utbetalingsmeldinger />);

    expect(markup).toContain('role="search"');
    expect(markup).not.toContain('Henter utbetalingsmeldinger');
  });

  it('viser lastestatus for den valgte saken uten et nytt søkefelt', () => {
    const markup = renderToStaticMarkup(<Utbetalingsmeldinger saksnummerForSak="ABC1234" />);

    expect(markup).not.toContain('role="search"');
    expect(markup).toContain('role="status"');
    expect(markup).toContain('Henter utbetalingsmeldinger for saksnummer ABC1234.');
  });
});
