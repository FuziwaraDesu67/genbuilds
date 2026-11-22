'use client';

import React, { useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth/context';

interface RecentProfilesBarProps {
  currentUid: string;
  currentNickname: string;
  currentAvatar?: string;
}

export default function RecentProfilesBar({
  currentUid,
  currentNickname,
  currentAvatar,
}: RecentProfilesBarProps) {
  const { isFavorited, toggleFavorite, favorites } = useAuth();

  // Clean up any legacy pre-seeded profiles from older localStorage keys
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('genbuilds_recent_profiles_tabs');
      } catch {}
    }
  }, []);

  // Build the list of tabs:
  // 1. Current active profile being viewed
  // 2. ONLY profiles that the user has explicitly starred (favorited)
  // No pre-seeded dummy profiles and no unstarred extra players!
  const currentTab = {
    uid: currentUid,
    nickname: currentNickname || 'Player',
    profilePicture: currentAvatar,
  };

  const starredTabs = favorites
    .filter((f) => f.targetUid !== currentUid)
    .map((f) => ({
      uid: f.targetUid,
      nickname: f.targetNickname || `UID ${f.targetUid}`,
      profilePicture: f.targetAvatarUrl || undefined,
    }));

  const tabs = [currentTab, ...starredTabs];

  const handleRemove = useCallback(
    async (e: React.MouseEvent, uidToRemove: string) => {
      e.stopPropagation();
      e.preventDefault();

      // If favorited, remove from favorites
      if (isFavorited(uidToRemove)) {
        await toggleFavorite(uidToRemove);
      }

      // If removing the currently viewed tab:
      // Navigate to the first remaining starred tab, or fallback to /leaderboard
      if (uidToRemove === currentUid) {
        const remaining = favorites.filter((f) => f.targetUid !== uidToRemove);
        if (remaining.length > 0 && typeof window !== 'undefined') {
          window.location.href = `/u/${remaining[0].targetUid}`;
        } else if (typeof window !== 'undefined') {
          window.location.href = '/leaderboard';
        }
      }
    },
    [isFavorited, toggleFavorite, currentUid, favorites]
  );

  const handleToggleStar = useCallback(
    async (e: React.MouseEvent, item: { uid: string; nickname: string; profilePicture?: string }) => {
      e.stopPropagation();
      e.preventDefault();
      await toggleFavorite(item.uid, item.nickname, item.profilePicture);
    },
    [toggleFavorite]
  );

  return (
    <div className="w-full bg-[#0a0e12] border border-[#1b252f] rounded-xl overflow-hidden select-none shadow-md mb-2">
      <div className="flex items-center overflow-x-auto no-scrollbar">
        {tabs.map((item) => {
          const isActive = item.uid === currentUid;
          const favorited = isFavorited(item.uid);

          return (
            <a
              key={item.uid}
              href={isActive ? undefined : `/u/${item.uid}`}
              onClick={(e) => {
                if (isActive) {
                  e.preventDefault();
                }
              }}
              className={cn(
                "group relative flex items-center gap-2 h-9 px-3.5 text-xs border-r border-[#1e2a35] cursor-pointer whitespace-nowrap transition-colors duration-150 shrink-0 decoration-transparent",
                isActive
                  ? "bg-[#18313a] text-white font-medium border-b-2 border-b-cyan-400"
                  : "bg-[#111920] text-[#8fa3b3] hover:bg-[#16212b] hover:text-[#f1f5f9]"
              )}
            >
              {/* Nickname */}
              <span className="font-sans tracking-tight text-[12.5px]">
                {item.nickname}
              </span>

              {/* Four-pointed Primogem / Star Icon (matches image ✦) */}
              <button
                type="button"
                onClick={(e) => handleToggleStar(e, item)}
                className="p-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
                title={favorited ? "Favorited in Watchlist (Click to unstar)" : "Bookmark this player (Click to star)"}
              >
                <svg
                  className={cn(
                    "w-3.5 h-3.5 transition-colors",
                    favorited
                      ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.5)]"
                      : isActive
                      ? "text-cyan-400 fill-cyan-400"
                      : "text-cyan-600/70 fill-cyan-600/70 group-hover:text-cyan-400 group-hover:fill-cyan-400"
                  )}
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                </svg>
              </button>

              {/* Close Button × */}
              <button
                type="button"
                onClick={(e) => handleRemove(e, item.uid)}
                className="p-0.5 rounded-full text-[#5d7182] hover:text-white hover:bg-white/10 transition-colors cursor-pointer opacity-70 group-hover:opacity-100"
                title={isActive ? `Close ${item.nickname}` : `Remove ${item.nickname} from favorites`}
              >
                <svg
                  className="w-3 h-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </a>
          );
        })}
      </div>
    </div>
  );
}
