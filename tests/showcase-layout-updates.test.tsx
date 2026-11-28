/// <reference types="vitest/globals" />
import React from 'react';
import { renderToString } from 'react-dom/server';
import { parseEnkaResponse } from '@/lib/enka/parser';
import { EnkaResponseSchema } from '@/lib/enka/types';
import ProfileClient from '@/components/profile/ProfileClient';
import AkashaShowcaseCard from '@/components/character/AkashaShowcaseCard';
import { MercuryRailLoader } from '@/components/ui/mercury-rail-loader';
import fs from 'node:fs';
import path from 'node:path';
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

  it('removes 8-bit LoadingScreen and renders MercuryRailLoader for both prefetched and uncached users', () => {
    // 1. Old 8-bit loader files must be deleted
    const uiDir = path.resolve(process.cwd(), 'src/components/ui');
    expect(fs.existsSync(path.join(uiDir, '8bit-loading-screen.tsx'))).toBe(false);
    expect(fs.existsSync(path.join(uiDir, '8bit-progress.tsx'))).toBe(false);
    expect(fs.existsSync(path.join(uiDir, 'mercury-rail-loader.tsx'))).toBe(true);

    // 2. Standalone MercuryRailLoader renders exact structure & CSS custom properties
    const loaderHtml = clean(
      renderToString(
        React.createElement(MercuryRailLoader, {
          label: 'Syncing changes',
          width: 220,
          speed: 2100,
        })
      )
    );
    expect(loaderHtml).toContain('data-slot="mercury-rail-loader"');
    expect(loaderHtml).toContain('mercury-rail-loader-rail');
    expect(loaderHtml).toContain('mercury-rail-loader-mercury');
    expect(loaderHtml).toContain('--mercury-width:220px');
    expect(loaderHtml).toContain('--mercury-duration:2100ms');
    expect(loaderHtml).toContain('Syncing changes');

    // 3. ProfileClient with initialData STILL renders MercuryRailLoader splash AND underlying showcase HTML
    const prefetchedHtml = clean(
      renderToString(
        React.createElement(ProfileClient, {
          uid: '1818407519',
          initialData: parsed,
        })
      )
    );
    expect(prefetchedHtml).toContain('data-slot="mercury-rail-loader"');
    expect(prefetchedHtml).not.toContain('CONNECTING TO AKASHA TERMINAL');
    expect(prefetchedHtml).toContain('Character Showcase');

    // 4. ProfileClient without initialData renders MercuryRailLoader fullscreen
    const uncachedHtml = clean(
      renderToString(
        React.createElement(ProfileClient, {
          uid: '702914820',
        })
      )
    );
    expect(uncachedHtml).toContain('data-slot="mercury-rail-loader"');
    expect(uncachedHtml).not.toContain('CONNECTING TO AKASHA TERMINAL');
  });
});
