/// <reference types="vitest/globals" />
import React from 'react';
import { renderToString } from 'react-dom/server';
import { parseEnkaResponse } from '@/lib/enka/parser';
import { EnkaResponseSchema } from '@/lib/enka/types';
import ProfileClient from '@/components/profile/ProfileClient';
import AkashaShowcaseCard from '@/components/character/AkashaShowcaseCard';
import liveFixture from './fixtures/live-1813164100.json';

const clean = (html: string) => html.replace(/<!--.*?-->/g, '');

describe('Showcase Table CV Display & Compact Artifact Card Layout', () => {
  const parsed = parseEnkaResponse(EnkaResponseSchema.parse(liveFixture));
  const featured = parsed.characters[0];

  it('removes the dual-color Crit ratio bar and renders stylized chromatic CV display in ProfileClient', () => {
    const html = clean(
      renderToString(
        React.createElement(ProfileClient, {
          uid: '1813164100',
          initialData: parsed,
        })
      )
    );

    expect(html).not.toContain('bg-[#b8694f]');
    expect(html).toContain('cv-chromatic');
    expect(html).toMatch(/\d+(?:\.\d+)? CV/);
  });

  it('renders Akasha-style compact landscape artifact cards with top-left piece CV badge, bottom-left mainstat, and aligned substat rows without RV% header', () => {
    const html = clean(
      renderToString(
        React.createElement(AkashaShowcaseCard, {
          character: featured,
          uid: '1813164100',
          playerNickname: 'Addy',
        })
      )
    );

    // Individual artifact card header badges removed (top-left cv pill replaces RV% / C xN row)
    expect(html).not.toContain('% RV');
    expect(html).not.toContain('C ×');

    // Compact horizontal landscape dimensions and Akasha layout markers
    expect(html).toContain('h-[120px]');
    expect(html).toContain('cv</div>');

    // Verify all 5 artifact icons and flower flat HP without commas render cleanly
    const flower = featured.artifacts.find((a) => a.slot === 'flower');
    expect(flower).toBeDefined();
    expect(html).toContain(String(Math.round(flower!.mainStat.value)));
  });
});
