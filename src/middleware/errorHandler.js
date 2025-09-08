function errorHandler(err, req, res, next) {
    console.error(err); 
    const statusCode = err.statusCode || 500;
    const message = err.message || 'An unexpected internal server error occurred.';

    res.status(statusCode).json({
        error: message,
    });
}

module.exports = errorHandler;