import joi from "joi"

export const validation = function (schema) {
    return async (req, res, next) => {

        let errorResult = [];

        for (const key of Object.keys(schema)) {
            const { error } = schema[key].validate(req[key] || {}, { abortEarly: false });

            if (error) {
                error.details.forEach(element => {
                    errorResult.push({
                        key,
                        path: element.path.join("."),
                        message: element.message
                    });
                });
            }
        }

        if (errorResult.length > 0) {
            return res.status(422).json({
                message: "validation error",
                errors: errorResult
            });
        }

        next();
    }
}