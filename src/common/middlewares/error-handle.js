
export const globalErrorHandle = ((err, req, res, next) => {
    const statusCode = err.cause || 500
    res.status(statusCode).json({
        message: err.message,
        stack: err.stack
    })

});