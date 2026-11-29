import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import type { ConfigError, ConfigResponse, FactoryConfig, ProjectCheck } from '../../shared/config';
import { ConfigService, describeWriteError } from './config.service';
import { describeError } from './work-items.service';

/** Editable copy of a project: list fields are comma-separated text while editing. */
interface DraftProject {
  key: number;
  /** ID as last saved; null for a project added since. Checks and cloning use the saved entry. */
  savedId: string | null;
  id: string;
  jiraKeys: string;
  path: string;
  remote: string;
  defaultBranch: string;
  description: string;
}

interface Draft {
  jira: { baseUrl: string; boardId: string; assignee: string; triggerStatus: string; reviewTransition: string; pollMinutes: string };
  automation: { intake: boolean; implement: boolean; worktreesDir: string; claudeCommand: string };
  projects: DraftProject[];
}

type PageState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; data: ConfigResponse };

let nextKey = 1;

function splitList(text: string): string[] {
  return text.split(/[,\s]+/).map((s) => s.trim()).filter((s) => s !== '');
}

function toDraft(c: FactoryConfig): Draft {
  return {
    jira: {
      baseUrl: c.jira.baseUrl,
      boardId: c.jira.boardId === null ? '' : String(c.jira.boardId),
      assignee: c.jira.assignee,
      triggerStatus: c.jira.triggerStatus,
      reviewTransition: c.jira.reviewTransition,
      pollMinutes: String(c.jira.pollMinutes),
    },
    automation: { ...c.automation },
    projects: c.projects.map((p) => ({
      key: nextKey++, savedId: p.id, id: p.id, jiraKeys: p.jiraKeys.join(', '), path: p.path, remote: p.remote,
      defaultBranch: p.defaultBranch, description: p.description,
    })),
  };
}

function fromDraft(d: Draft): unknown {
  return {
    version: 1,
    jira: {
      baseUrl: d.jira.baseUrl,
      boardId: d.jira.boardId.trim() === '' ? null : d.jira.boardId.trim(),
      assignee: d.jira.assignee,
      triggerStatus: d.jira.triggerStatus,
      reviewTransition: d.jira.reviewTransition,
      pollMinutes: d.jira.pollMinutes.trim() === '' ? null : d.jira.pollMinutes.trim(),
    },
    automation: { ...d.automation },
    projects: d.projects.map((p) => ({
      id: p.id, jiraKeys: splitList(p.jiraKeys), path: p.path, remote: p.remote, defaultBranch: p.defaultBranch,
      description: p.description,
    })),
  };
}

@Component({
  selector: 'app-settings-page',
  imports: [FormsModule, RouterLink],
  templateUrl: './settings-page.html',
})
export class SettingsPage {
  private readonly service = inject(ConfigService);

  protected readonly state = signal<PageState>({ kind: 'loading' });
  protected readonly draft = signal<Draft | null>(null);
  protected readonly busy = signal<string | null>(null);
  protected readonly message = signal<{ kind: 'ok' | 'error'; text: string } | null>(null);
  protected readonly fieldErrors = signal<ConfigError[]>([]);

  protected readonly data = computed(() => {
    const s = this.state();
    return s.kind === 'loaded' ? s.data : null;
  });

  constructor() {
    inject(Title).setTitle('Settings · AI Software Factory');
    this.service.load().subscribe({
      next: (data) => this.loaded(data),
      error: (err: unknown) => this.state.set({ kind: 'error', message: describeError(err) }),
    });
  }

  private loaded(data: ConfigResponse): void {
    this.state.set({ kind: 'loaded', data });
    this.draft.set(toDraft(data.config));
    this.fieldErrors.set([]);
  }

  /** Errors for one field path; a project field also collects its indexed entries (jiraKeys[0] → jiraKeys). */
  protected errorsFor(path: string): string {
    return this.fieldErrors()
      .filter((e) => e.path === path || e.path.replace(/\[\d+\]$/, '') === path)
      .map((e) => e.message)
      .join('; ');
  }

  protected projectPath(index: number, field: string): string {
    return `projects[${index}].${field}`;
  }

  protected checkOf(p: DraftProject): ProjectCheck | null {
    const d = this.data();
    return p.savedId !== null && d ? (d.checks[p.savedId] ?? null) : null;
  }

  protected savedRemote(p: DraftProject): string {
    return this.data()?.config.projects.find((x) => x.id === p.savedId)?.remote ?? '';
  }

  protected addProject(): void {
    const d = this.draft();
    if (!d) return;
    d.projects.push({
      key: nextKey++, savedId: null, id: '', jiraKeys: '', path: '', remote: '', defaultBranch: 'main', description: '',
    });
    this.draft.set({ ...d });
  }

  protected removeProject(key: number): void {
    const d = this.draft();
    if (!d) return;
    this.draft.set({ ...d, projects: d.projects.filter((p) => p.key !== key) });
    this.fieldErrors.set([]);
  }

  protected save(): void {
    const d = this.draft();
    if (!d || this.busy()) return;
    this.busy.set('save');
    this.message.set(null);
    this.service.save(fromDraft(d) as FactoryConfig).subscribe({
      next: (data) => {
        this.busy.set(null);
        this.loaded(data);
        this.message.set({ kind: 'ok', text: `Saved ${data.file}.` });
      },
      error: (err: unknown) => {
        this.busy.set(null);
        const { message, errors } = describeWriteError(err);
        this.fieldErrors.set(errors);
        this.message.set({ kind: 'error', text: errors.length > 0 ? `${message} ${errors.length} field(s) to fix.` : message });
      },
    });
  }

  protected clone(p: DraftProject): void {
    if (p.savedId === null || this.busy()) return;
    const id = p.savedId;
    this.busy.set(`clone:${id}`);
    this.message.set(null);
    this.service.clone(id).subscribe({
      next: (data) => {
        this.busy.set(null);
        this.state.set({ kind: 'loaded', data });
        this.message.set({ kind: 'ok', text: `Cloned ${id}.` });
      },
      error: (err: unknown) => {
        this.busy.set(null);
        this.message.set({ kind: 'error', text: describeWriteError(err).message });
      },
    });
  }

  /** Local 'YYYY-MM-DD HH:MM' of an ISO date-time. */
  protected readonly formatTime = (iso: string | null): string => {
    if (iso === null) return 'not finished';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const p = (n: number): string => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };
}
