// Which registry projects a Jira ticket concerns: the projects claiming the ticket's Jira project key,
// then projects the ticket text names explicitly (by registry ID or by another Jira project key).
import type { FactoryConfig } from '../../dashboard/shared/config.ts';
import { projectsForJiraKey } from '../../dashboard/shared/config.ts';

export function jiraProjectKeyOf(issueKey: string): string {
  return issueKey.slice(0, issueKey.lastIndexOf('-'));
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Registry project IDs for a ticket: the Jira key's projects, then the ones named, in registry order.
 * This is only intake's starting point; the spec decides the final list and the order changes land in.
 */
export function resolveProjects(config: FactoryConfig, issueKey: string, ticketText: string): string[] {
  const found: string[] = projectsForJiraKey(config, jiraProjectKeyOf(issueKey)).map((p) => p.id);
  for (const p of config.projects) {
    if (found.includes(p.id)) continue;
    // The registry ID as a whole word: not inside a longer name such as other-blackvue-sync or blackvue-sync2,
    // and not a file name such as blackvue-sync.ts (a sentence-ending period is fine).
    const byId = new RegExp(`(?<![A-Za-z0-9_.-])${escapeRe(p.id)}(?![A-Za-z0-9_-])(?!\\.[A-Za-z0-9])`, 'i').test(ticketText);
    // Another Jira key of this project, in capitals: KEY-123 or a standalone KEY.
    const byKey = p.jiraKeys.some((k) => new RegExp(`(?<![A-Za-z0-9_])${escapeRe(k)}(?:-\\d+)?(?![A-Za-z0-9_])`).test(ticketText));
    if (byId || byKey) found.push(p.id);
  }
  return found;
}
