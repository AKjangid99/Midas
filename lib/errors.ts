export function errorMessage(error: unknown, fallback = 'Something went wrong. Try again.') {
    return error instanceof Error && error.message ? error.message : fallback;
}
