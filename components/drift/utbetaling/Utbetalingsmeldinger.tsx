'use client';

import { BodyShort, CopyButton, Heading, Loader, Search, Table, VStack } from '@navikt/ds-react';
import { Alert } from 'components/felles/alert/Alert.tsx';
import { hentUtbetalingsmeldinger } from 'lib/clientApi';
import type { UtbetalingsmeldingDto } from 'lib/types/utbetaling';
import { formaterDatoMedTidspunktSekunderForFrontend } from 'lib/utils/date';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import styles from './Utbetalingsmeldinger.module.css';

function feilmeldingForStatus(status: number): string {
  if (status === 400) {
    return 'Sjekk saksnummeret og prøv igjen.';
  }
  if (status === 401) {
    return 'Innloggingen er utløpt. Logg inn på nytt.';
  }
  if (status === 403) {
    return 'Du har ikke tilgang til å se utbetalingsmeldinger.';
  }
  if (status === 404) {
    return 'Fant ingen utbetalingsmeldinger for saksnummeret.';
  }
  if (status >= 500) {
    return 'Utbetalingsmeldingene er ikke tilgjengelige akkurat nå. Prøv igjen senere.';
  }
  return 'Kunne ikke hente utbetalingsmeldinger. Prøv igjen.';
}

function formaterOpprettet(opprettet: string): string {
  try {
    return formaterDatoMedTidspunktSekunderForFrontend(opprettet);
  } catch {
    return opprettet;
  }
}

export const Utbetalingsmeldinger = ({ saksnummerForSak }: { saksnummerForSak?: string }) => {
  const [saksnummer, setSaksnummer] = useState('');
  const [feltfeil, setFeltfeil] = useState<string>();
  const [søk, setSøk] = useState<{ saksnummer: string; id: number }>();
  const søkId = useRef(0);
  const harFastSaksnummer = saksnummerForSak !== undefined;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = saksnummer.trim();
    setFeltfeil(trimmed ? undefined : 'Skriv inn et saksnummer.');
    setSøk(trimmed ? { saksnummer: trimmed, id: ++søkId.current } : undefined);
  };

  return (
    <VStack className={styles.container} gap="space-16" marginBlock={harFastSaksnummer ? undefined : 'space-32'}>
      <Heading size={harFastSaksnummer ? 'medium' : 'large'} level={harFastSaksnummer ? '2' : '1'}>
        Utbetalingsmeldinger
      </Heading>

      {harFastSaksnummer ? (
        <Meldingsresultat key={saksnummerForSak} saksnummer={saksnummerForSak} />
      ) : (
        <>
          <form className={styles.searchForm} role="search" onSubmit={handleSubmit}>
            <Search
              label="Saksnummer"
              placeholder="Skriv inn saksnummer"
              value={saksnummer}
              error={feltfeil}
              onChange={(value) => {
                setSaksnummer(value);
                if (feltfeil) setFeltfeil(undefined);
              }}
            />
          </form>
          {søk && <Meldingsresultat key={søk.id} saksnummer={søk.saksnummer} />}
        </>
      )}
    </VStack>
  );
};

function Meldingsresultat({ saksnummer }: { saksnummer: string }) {
  const [resultat, setResultat] = useState<{ meldinger: UtbetalingsmeldingDto[] } | { feilmelding: string }>();
  const [åpneRader, setÅpneRader] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let aktiv = true;

    const hent = async () => {
      try {
        const response = await hentUtbetalingsmeldinger(saksnummer);
        if (!aktiv) return;

        if (!response.ok) {
          setResultat({ feilmelding: feilmeldingForStatus(response.status) });
          return;
        }

        const meldinger = await response.json();
        if (aktiv) setResultat({ meldinger });
      } catch {
        if (aktiv) setResultat({ feilmelding: 'Kunne ikke hente utbetalingsmeldinger. Prøv igjen.' });
      }
    };

    void hent();
    return () => {
      aktiv = false;
    };
  }, [saksnummer]);

  if (!resultat) {
    return (
      <div className={styles.loading} role="status" aria-live="polite">
        <Loader size="small" aria-hidden="true" />
        <BodyShort>Henter utbetalingsmeldinger for saksnummer {saksnummer}.</BodyShort>
      </div>
    );
  }

  if ('feilmelding' in resultat) {
    return (
      <Alert variant="error" size="small">
        {resultat.feilmelding}
      </Alert>
    );
  }

  const { meldinger } = resultat;

  if (meldinger.length === 0) {
    return (
      <Alert variant="info" size="small">
        Ingen utbetalingsmeldinger funnet for saksnummer {saksnummer}.
      </Alert>
    );
  }

  return (
    <>
      <BodyShort>Viser utbetalingsmeldinger for saksnummer {saksnummer}.</BodyShort>
      <div
        className={styles.tableScroll}
        role="region"
        aria-label="Utbetalingsmeldinger"
        // Focusable so keyboard users can scroll the overflow region.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        <Table className={styles.table} size="medium" zebraStripes>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell className={styles.expandColumn} scope="col" />
              <Table.HeaderCell className={styles.referenceHeader} scope="col">
                Referanse
              </Table.HeaderCell>
              <Table.HeaderCell className={styles.typeColumn} scope="col">
                Utbetalingsmeldingstype
              </Table.HeaderCell>
              <Table.HeaderCell className={styles.dateColumn} scope="col">
                Opprettet
              </Table.HeaderCell>
              <Table.HeaderCell className={styles.statusColumn} scope="col">
                Status
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {meldinger.map((melding, index) => {
              const rowKey = `${melding.referanse}-${melding.utbetalingsmeldingType}-${melding.opprettet}-${melding.status}-${index}`;

              return (
                <Table.ExpandableRow
                  key={rowKey}
                  open={åpneRader.has(rowKey)}
                  onOpenChange={(open) => {
                    setÅpneRader((current) => {
                      const next = new Set(current);
                      if (open) {
                        next.add(rowKey);
                      } else {
                        next.delete(rowKey);
                      }
                      return next;
                    });
                  }}
                  content={
                    <div
                      className={styles.messageScroll}
                      role="region"
                      aria-label={`Melding for referanse ${melding.referanse}`}
                      // Focusable so keyboard users can scroll long message content.
                      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                      tabIndex={0}
                    >
                      <pre>{melding.melding}</pre>
                    </div>
                  }
                >
                  <Table.DataCell className={styles.referenceColumn}>
                    <div className={styles.referenceContent}>
                      <span>{melding.referanse}</span>
                      <CopyButton copyText={melding.referanse} title="Kopier referanse" size="xsmall" />
                    </div>
                  </Table.DataCell>
                  <Table.DataCell className={styles.typeColumn}>{melding.utbetalingsmeldingType}</Table.DataCell>
                  <Table.DataCell className={styles.dateColumn}>{formaterOpprettet(melding.opprettet)}</Table.DataCell>
                  <Table.DataCell className={styles.statusColumn}>{melding.status}</Table.DataCell>
                </Table.ExpandableRow>
              );
            })}
          </Table.Body>
        </Table>
      </div>
    </>
  );
}
