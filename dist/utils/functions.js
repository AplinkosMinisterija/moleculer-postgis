"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseToJsonIfNeeded = void 0;
function parseToJsonIfNeeded(query) {
    if (!query)
        return;
    if (typeof query === 'string') {
        try {
            query = JSON.parse(query);
        }
        catch (err) { }
    }
    return query;
}
exports.parseToJsonIfNeeded = parseToJsonIfNeeded;
//# sourceMappingURL=functions.js.map