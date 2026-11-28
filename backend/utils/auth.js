// Dependency-free password hashing (scrypt) and HS256 JWTs (Node crypto only).
const crypto = require('crypto');

const b64 = (input) => Buffer.from(input).toString('base64url');

exports.hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
};

exports.verifyPassword = (password, stored) => {
    const [salt, hash] = (stored || '').split(':');
    if (!salt || !hash) return false;
    const attempt = crypto.scryptSync(String(password), salt, 64);
    const expected = Buffer.from(hash, 'hex');
    return attempt.length === expected.length && crypto.timingSafeEqual(attempt, expected);
};

exports.signToken = (payload, days = 7) => {
    const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + days * 86400 }));
    const sig = crypto.createHmac('sha256', process.env.JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    return `${header}.${body}.${sig}`;
};

exports.verifyToken = (token) => {
    const [header, body, sig] = (token || '').split('.');
    if (!header || !body || !sig) return null;
    const expected = crypto.createHmac('sha256', process.env.JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.exp > Date.now() / 1000 ? payload : null;
};
