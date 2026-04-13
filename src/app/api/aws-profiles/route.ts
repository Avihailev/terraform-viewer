import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";

function parseProfiles(content: string, isCredentials: boolean): string[] {
  const profiles: string[] = [];
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("[")) continue;

    if (isCredentials) {
      // credentials: [profile-name]
      const m = trimmed.match(/^\[([^\]]+)\]/);
      if (m) profiles.push(m[1].trim());
    } else {
      // config: [default] or [profile name]
      if (trimmed.match(/^\[default\]/)) {
        profiles.push("default");
      } else {
        const m = trimmed.match(/^\[profile\s+([^\]]+)\]/);
        if (m) profiles.push(m[1].trim());
      }
    }
  }
  return profiles;
}

export async function GET() {
  const awsDir = path.join(os.homedir(), ".aws");
  const profileSet = new Set<string>();

  for (const [filename, isCreds] of [
    ["config", false],
    ["credentials", true],
  ] as [string, boolean][]) {
    try {
      const content = fs.readFileSync(path.join(awsDir, filename), "utf-8");
      for (const p of parseProfiles(content, isCreds)) {
        profileSet.add(p);
      }
    } catch {
      // file doesn't exist or isn't readable
    }
  }

  const profiles = Array.from(profileSet).sort((a, b) =>
    a === "default" ? -1 : b === "default" ? 1 : a.localeCompare(b),
  );

  return NextResponse.json({ profiles });
}
