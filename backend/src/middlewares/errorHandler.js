const catchErrors = (fn) => {
  return function (req, res, next) {
    return fn(req, res, next).catch((err) => {
      console.error('Controller Error:', err);
      res.status(500).json({
        success: false,
        result: null,
        message: err.message || 'Internal Server Error',
      });
    });
  };
};

const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.originalUrl}`,
  });
};

module.exports = {
  catchErrors,
  notFound,
};

