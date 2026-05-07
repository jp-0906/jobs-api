// const { CustomAPIError } = require('../errors')
const { StatusCodes } = require('http-status-codes')
const errorHandlerMiddleware = (err, req, res, next) => {
    let customError = {
        statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
        msg: err.message || 'Something went wrong try again later'
    };

    // if (err instanceof CustomAPIError) {
    //   return res.status(err.statusCode).json({ msg: err.message })
    // }
    if (err.name === 'ValidationError') {
        /*for custom error msg
            if (Object.keys(err.errors).length === 1) {
                customError.msg = `Missing value in ${Object.keys(err.errors)} field, please enter a value`;
            }
            else {
                const fields = Object.keys(err.errors)
                    .sort()
                    .reduce((prev, curr, index) => {
                        if (index === Object.keys(err.errors).length - 1) {
                        return `${prev} and ${curr}`;
                        }
                        return `${prev}, ${curr}`;
                    });
                customError.msg = `Missing values in ${fields} fields, please enter a value for each field`;
            }
        */
        customError.msg = Object.values(err.errors)
            .map(item => item.message)
            .join(', ');
        customError.statusCode = StatusCodes.BAD_REQUEST;
    }
    else if (err.name === 'CastError') {
        customError.msg = `No item found with id: ${err.value}`;
        customError.statusCode = StatusCodes.NOT_FOUND;
    }
    else if (err.code && err.code === 11000) {
        customError.msg = `Duplicate value entered for ${Object.keys(err.keyValue)} field, please choose another value`;
        customError.statusCode = StatusCodes.BAD_REQUEST;
    }

    // return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ err })
    return res.status(customError.statusCode).json({ success: false, msg: customError.msg });
}

module.exports = errorHandlerMiddleware
