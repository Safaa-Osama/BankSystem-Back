import joi from "joi";

export const depositSchema = {
    body: joi.object({
        amount: joi.number().greater(0).required()
    }).required()
};

export const withdrawSchema = {
    body: joi.object({
        amount: joi.number().greater(0).required()
    }).required()
};

export const transferSchema = {
    body: joi.object({
        amount: joi.number().greater(0).required(),
        recipientAccountNum: joi.string().required()
    }).required()
};

export const statementSchema = {
    query: joi.object({
        from: joi.date().iso().optional(),
        to: joi.date().iso().optional(),
        accountNum: joi.string().optional()
    }).required()
};
