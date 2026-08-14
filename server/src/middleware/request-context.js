// Populates req.context.user, which stays null until authentication
// middleware is introduced (Phase 7). Business logic should read from
// req.context.user rather than assuming no-auth everywhere, so that
// wiring in real authentication later doesn't require touching every module.
export function requestContext(req, res, next) {
  req.context = {
    requestId: req.requestId,
    user: null,
  };
  next();
}
