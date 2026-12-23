/**
 * Applies a Firebase profile update state refresh without spreading the User
 * instance into a plain object, preserving prototype methods (e.g. getIdToken).
 */
export function applyUserInstanceUpdate<T>(params: {
    currentUser: T | null;
    setUser: (user: T | null) => void;
    bumpRevision: (updater: (revision: number) => number) => void;
}): T | null {
    const { currentUser, setUser, bumpRevision } = params;

    if (!currentUser) {
        setUser(null);
        bumpRevision((revision) => revision + 1);
        return null;
    }

    setUser(currentUser);
    bumpRevision((revision) => revision + 1);
    return currentUser;
}
