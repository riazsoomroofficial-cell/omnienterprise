"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
function validate(rules) {
    return (req, res, next) => {
        const errors = [];
        for (const rule of rules) {
            const value = req.body[rule.field];
            if (rule.required && (value === undefined || value === null || value === '')) {
                errors.push(rule.message || `${rule.field} is required`);
                continue;
            }
            if (!rule.required && (value === undefined || value === null)) {
                continue;
            }
            if (rule.type === 'email') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (typeof value !== 'string' || !emailRegex.test(value)) {
                    errors.push(rule.message || `${rule.field} must be a valid email`);
                }
            }
            if (rule.type === 'uuid') {
                const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
                if (typeof value !== 'string' || !uuidRegex.test(value)) {
                    errors.push(rule.message || `${rule.field} must be a valid UUID`);
                }
            }
            if (rule.type === 'number' && typeof value !== 'number') {
                errors.push(rule.message || `${rule.field} must be a number`);
            }
            if (rule.type === 'string' && typeof value !== 'string') {
                errors.push(rule.message || `${rule.field} must be a string`);
            }
            if (typeof value === 'string') {
                if (rule.minLength && value.length < rule.minLength) {
                    errors.push(rule.message || `${rule.field} must be at least ${rule.minLength} characters`);
                }
                if (rule.maxLength && value.length > rule.maxLength) {
                    errors.push(rule.message || `${rule.field} must be at most ${rule.maxLength} characters`);
                }
            }
            if (typeof value === 'number') {
                if (rule.min !== undefined && value < rule.min) {
                    errors.push(rule.message || `${rule.field} must be at least ${rule.min}`);
                }
                if (rule.max !== undefined && value > rule.max) {
                    errors.push(rule.message || `${rule.field} must be at most ${rule.max}`);
                }
            }
            if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
                errors.push(rule.message || `${rule.field} format is invalid`);
            }
        }
        if (errors.length > 0) {
            res.status(400).json({ error: 'Validation failed', details: errors });
            return;
        }
        next();
    };
}
//# sourceMappingURL=validation.middleware.js.map