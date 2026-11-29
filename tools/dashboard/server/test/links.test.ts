// Offline tests for shared/links.ts: URL helpers for the file and view routes.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  fileHrefToViewHref, filesHref, isMarkdownPath, isSpaHref, viewHref, workItemIdOf,
} from '../../shared/links.ts';

describe('fileHrefToViewHref', () => {
  it('maps a files href to a view href', () => {
    assert.equal(fileHrefToViewHref('/files/002/status.md'), '/view/002/status.md');
  });

  it('keeps the fragment', () => {
    assert.equal(fileHrefToViewHref('/files/001/idea.md#triage'), '/view/001/idea.md#triage');
  });

  it('maps null to null', () => {
    assert.equal(fileHrefToViewHref(null), null);
  });

  it('leaves other hrefs unchanged', () => {
    assert.equal(fileHrefToViewHref('https://e.x/y'), 'https://e.x/y');
  });
});

describe('isSpaHref', () => {
  it('accepts in-app paths', () => {
    assert.equal(isSpaHref('/'), true);
    assert.equal(isSpaHref('/work-items/001#evidence'), true);
    assert.equal(isSpaHref('/view/002/a.md'), true);
    assert.equal(isSpaHref('/settings'), true);
    assert.equal(isSpaHref('/settings/x'), false);
  });

  it('rejects other hrefs', () => {
    assert.equal(isSpaHref('/files/002/a.md'), false);
    assert.equal(isSpaHref('/api/work-items'), false);
    assert.equal(isSpaHref('https://e.x'), false);
    assert.equal(isSpaHref('#x'), false);
    assert.equal(isSpaHref(''), false);
    assert.equal(isSpaHref('//host/view/x'), false);
  });
});

describe('filesHref and viewHref', () => {
  it('encode each segment and join with slashes', () => {
    assert.equal(filesHref(['002', 'a b.md']), '/files/002/a%20b.md');
    assert.equal(viewHref(['002', 'a b.md']), '/view/002/a%20b.md');
  });
});

describe('isMarkdownPath', () => {
  it('matches the .md extension case-insensitively', () => {
    assert.equal(isMarkdownPath(['002', 'README.MD']), true);
  });

  it('rejects other extensions', () => {
    assert.equal(isMarkdownPath(['003', 'x.log']), false);
  });
});

describe('workItemIdOf', () => {
  it('returns the first segment when it is a three-digit id', () => {
    assert.equal(workItemIdOf(['002', 'x']), '002');
    assert.equal(workItemIdOf(['BVS-123', 'status.md']), 'BVS-123');
    assert.equal(workItemIdOf(['bvs-123', 'x']), null);
  });

  it('returns null for other first segments and empty input', () => {
    assert.equal(workItemIdOf(['notes', 'x']), null);
    assert.equal(workItemIdOf([]), null);
  });
});
