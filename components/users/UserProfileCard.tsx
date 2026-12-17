"use client";

import Image from "next/image";
import {
  LuBuilding2,
  LuCalendar,
  LuExternalLink,
  LuFolderGit2,
  LuGitFork,
  LuGlobe,
  LuTwitter,
  LuUserCheck,
  LuUsers,
} from "react-icons/lu";
import type { UserProfile } from "@/lib/github-user";

interface UserProfileCardProps {
  profile: UserProfile;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function UserProfileCard({ profile }: UserProfileCardProps) {
  const statItems = [
    {
      label: "Followers",
      value: formatNumber(profile.followers),
      icon: LuUsers,
    },
    {
      label: "Following",
      value: formatNumber(profile.following),
      icon: LuUserCheck,
    },
    {
      label: "Repositories",
      value: formatNumber(profile.repositoriesCount),
      icon: LuFolderGit2,
    },
    {
      label: "Forked Count",
      value: formatNumber(profile.forkedCount),
      icon: LuGitFork,
    },
  ];

  return (
    <section
      aria-labelledby="user-profile-heading"
      className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      {/* Header: Avatar, Name, Username */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Image
          src={profile.avatarUrl}
          alt={`${profile.login} avatar`}
          width={88}
          height={88}
          className="h-20 w-20 shrink-0 rounded-xl border border-border bg-card object-cover sm:h-22 sm:w-22"
        />

        <div className="min-w-0 flex-1">
          <h2
            id="user-profile-heading"
            className="truncate text-xl font-semibold text-foreground sm:text-2xl"
          >
            {profile.name ?? profile.login}
          </h2>
          <a
            href={profile.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-electric hover:underline sm:text-base"
          >
            <span>@{profile.login}</span>
            <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </a>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {profile.bio ?? "No bio provided."}
          </p>
        </div>
      </div>

      {/* Counts Grid: Followers, Following, Repositories, Forked */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-lg border border-border bg-card p-3.5"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
                <Icon aria-hidden="true" className="h-4 w-4 text-primary" />
                <span>{item.label}</span>
              </div>
              <p className="mt-1.5 text-xl font-semibold text-foreground">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Metadata: Company, Website, Twitter, Account Created At */}
      <dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
        <div className="flex items-center gap-3">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <LuBuilding2 aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Company:</span>
          </dt>
          <dd className="min-w-0 truncate font-medium text-foreground">
            {profile.company ?? (
              <span className="text-muted-foreground">Not specified</span>
            )}
          </dd>
        </div>

        <div className="flex items-center gap-3">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <LuGlobe aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Website:</span>
          </dt>
          <dd className="min-w-0 truncate font-medium">
            {profile.websiteUrl ? (
              <a
                href={profile.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-electric hover:underline"
              >
                <span className="truncate">{profile.websiteUrl}</span>
                <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              </a>
            ) : (
              <span className="text-muted-foreground">Not specified</span>
            )}
          </dd>
        </div>

        <div className="flex items-center gap-3">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <LuTwitter aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Twitter:</span>
          </dt>
          <dd className="min-w-0 truncate font-medium">
            {profile.twitterUsername ? (
              <a
                href={`https://x.com/${encodeURIComponent(profile.twitterUsername)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-info hover:underline"
              >
                <span>@{profile.twitterUsername}</span>
                <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              </a>
            ) : (
              <span className="text-muted-foreground">Not specified</span>
            )}
          </dd>
        </div>

        <div className="flex items-center gap-3">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <LuCalendar aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Joined:</span>
          </dt>
          <dd className="font-medium text-foreground">
            {formatDate(profile.createdAt)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
