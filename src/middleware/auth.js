export function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

export function requireCountry(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'COUNTRY') {
    return res.status(403).json({ error: 'Country access required.' });
  }
  next();
}
