import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { applyUserInstanceUpdate } from '../lib/authUserState.ts';

class MockFirebaseUser {
    uid;
    displayName;

    constructor(uid, displayName) {
        this.uid = uid;
        this.displayName = displayName;
    }

    async getIdToken() {
        return `token:${this.uid}`;
    }

    async reload() {
        return undefined;
    }
}

describe('AuthContext User instance preservation (lib/authUserState.ts)', () => {
    it('preserves the exact User instance and prototype methods while bumping revision', async () => {
        const mockUser = new MockFirebaseUser('uid-1', 'Updated Name');
        let storedUser = null;
        let revision = 0;

        const returned = applyUserInstanceUpdate({
            currentUser: mockUser,
            setUser: (u) => {
                storedUser = u;
            },
            bumpRevision: (updater) => {
                revision = updater(revision);
            },
        });

        assert.equal(returned, mockUser);
        assert.equal(storedUser, mockUser);
        assert.equal(storedUser instanceof MockFirebaseUser, true);
        assert.equal(typeof storedUser.getIdToken, 'function');
        assert.equal(typeof storedUser.reload, 'function');
        assert.equal(await storedUser.getIdToken(), 'token:uid-1');
        assert.equal(revision, 1);
    });

    it('clears state and bumps revision when currentUser is null', () => {
        let storedUser = new MockFirebaseUser('uid-2', 'Old Name');
        let revision = 3;

        const returned = applyUserInstanceUpdate({
            currentUser: null,
            setUser: (u) => {
                storedUser = u;
            },
            bumpRevision: (updater) => {
                revision = updater(revision);
            },
        });

        assert.equal(returned, null);
        assert.equal(storedUser, null);
        assert.equal(revision, 4);
    });

    it('AuthContext does not spread auth.currentUser into a plain object', () => {
        const source = fs.readFileSync(
            path.resolve(process.cwd(), 'context/AuthContext.tsx'),
            'utf8'
        );

        assert.equal(source.includes('...auth.currentUser'), false);
        assert.equal(source.includes('applyUserInstanceUpdate'), true);
    });
});
