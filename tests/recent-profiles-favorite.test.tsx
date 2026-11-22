import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import ReactDOMServer from 'react-dom/server';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
}));

import RecentProfilesBar from '@/components/profile/RecentProfilesBar';
import Navbar from '@/components/navbar/Navbar';

describe('Recent Profiles History & GitHub Links', () => {
  it('renders RecentProfilesBar with ONLY the current profile and does NOT put unstarred/dummy players', () => {
    const html = ReactDOMServer.renderToString(
      <RecentProfilesBar
        currentUid="1818407519"
        currentNickname="Sancho"
      />
    );

    // Active profile must be rendered
    expect(html).toContain('Sancho');
    expect(html).toContain('border-b-cyan-400');

    // No hardcoded or unstarred dummy players should ever appear
    expect(html).not.toContain('DianaLegend');
    expect(html).not.toContain('Aether_Rathod');
    expect(html).not.toContain('Goofy');
    expect(html).not.toContain('AnirudhArcade');
    expect(html).not.toContain('KitsuneSky');
  });

  it('renders developer GitHub profile link to https://github.com/FuziwaraDesu67 in Navbar', () => {
    const html = ReactDOMServer.renderToString(<Navbar />);
    expect(html).toContain('https://github.com/FuziwaraDesu67');
    expect(html).toContain('GitHub');
  });
});
