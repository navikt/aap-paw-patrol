import { BodyShort, HStack, Label, Link, List, VStack } from '@navikt/ds-react';
import { OppdaterIdenterModal } from 'components/drift/person-identer/OppdaterIdenterModal';
import { TilbakestillRettighetsperiodeModal } from 'components/drift/tilbakestillrettighetsperiode/TilbakestillRettighetsperiodeModal';
import { FetchJsonBody, hentSakDriftsinfo } from 'lib/clientApi';
import { formaterDatoForFrontend, formaterDatoMedTidspunktSekunderForFrontend } from 'lib/utils/date';
import NextLink from 'next/link';

type SakDriftsinfoDTO = FetchJsonBody<ReturnType<typeof hentSakDriftsinfo>>;

export const SakInfoPanel = ({ sak }: { sak: SakDriftsinfoDTO }) => (
  <VStack gap="space-32" marginBlock="space-0 space-32">
    <HStack gap="space-8" justify="space-between" align="start">
      <div>
        <Label>Rettighetsperiode</Label>
        <BodyShort>
          {formaterDatoForFrontend(sak.rettighetsperiode.fom)} - {formaterDatoForFrontend(sak.rettighetsperiode.tom)}
        </BodyShort>
      </div>
      {sak.behandlinger.find((b) => b.vurderingsbehov.find((v) => v === 'SØKNAD_TRUKKET')) && (
        <TilbakestillRettighetsperiodeModal saksnummer={sak.saksnummer} />
      )}
    </HStack>
    <div>
      <Label>Opprettet</Label>
      <BodyShort>{formaterDatoMedTidspunktSekunderForFrontend(sak.opprettetTidspunkt)}</BodyShort>
    </div>
    <div>
      <Label>Behandlinger</Label>
      <BodyShort>
        {sak.behandlinger.length} ({sak.behandlinger.filter((b) => b.årsakTilOpprettelse === 'MELDEKORT').length}{' '}
        meldekort)
      </BodyShort>
    </div>
    <div>
      <Label>PersonId</Label>
      <BodyShort>{sak.person.personId}</BodyShort>
    </div>
    <div>
      <HStack gap="space-8" justify="space-between">
        <Label>Antall identer (fnr, dnr)</Label>
        <OppdaterIdenterModal saksnummer={sak.saksnummer} />
      </HStack>
      <BodyShort>{sak.person.antallIdenter}</BodyShort>
    </div>
    <div>
      <Label>Andre saker på bruker</Label>
      {!sak.andreSakerPåBruker?.length ? (
        <BodyShort>Ingen</BodyShort>
      ) : (
        <List>
          {sak.andreSakerPåBruker.map((saksnummer) => (
            <List.Item key={`rel-sak-${saksnummer}`}>
              <Link as={NextLink} href={`/drift/sak/${saksnummer}`}>
                {saksnummer}
              </Link>
            </List.Item>
          ))}
        </List>
      )}
    </div>
  </VStack>
);
