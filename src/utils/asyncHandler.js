/**
 * Wraps async route handlers to catch errors and pass them to error middleware
 * Usage: router.post('/route', asyncHandler(controller.handler))
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
      console.error('Async Handler Error:', err);
      next(err);
    });
  };
};

export default asyncHandler;
