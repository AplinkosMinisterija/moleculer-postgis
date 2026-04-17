"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostgisMixin = exports.PopulateHandlerFn = void 0;
const moleculer_1 = require("moleculer");
const GeoJSON = __importStar(require("geojsonjs"));
const utils_1 = require("./utils");
const queries_1 = require("./queries");
const lodash_1 = require("lodash");
function PopulateHandlerFn(action) {
    return function (ctx, values, docs, field) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!values.length)
                return null;
            const rule = field.populate;
            const params = Object.assign(Object.assign({}, (rule.params || {})), { id: values, mapping: true, throwIfNotExist: false });
            const byKey = yield ctx.call(action, params, rule.callOptions);
            let fieldName = field.name;
            if (rule.keyField) {
                fieldName = rule.keyField;
            }
            return docs === null || docs === void 0 ? void 0 : docs.map((d) => {
                const fieldValue = d[fieldName];
                if (!fieldValue)
                    return null;
                return byKey[fieldValue] || null;
            });
        });
    };
}
exports.PopulateHandlerFn = PopulateHandlerFn;
function PostgisMixin(opts) {
    opts = (0, lodash_1.merge)({}, {
        srid: 3346,
        geojson: { maxDecimalDigits: 9, options: 0 },
    }, opts || {});
    function _getPropertiesFromFeatureCollection(geom, property) {
        if (!geom)
            return;
        const properties = GeoJSON.getFeatures(geom)
            .map((feature) => feature.properties)
            .filter((p) => !!p);
        if (property) {
            return properties.map((p) => p[property]).filter((p) => !!p);
        }
        return properties;
    }
    function _applyGeomFilterFunction(ctx) {
        var _a, _b, _c, _d;
        return __awaiter(this, void 0, void 0, function* () {
            ctx.params.query = (0, utils_1.parseToJsonIfNeeded)(ctx.params.query);
            if (!((_a = ctx.params) === null || _a === void 0 ? void 0 : _a.query)) {
                return ctx;
            }
            for (const key of Object.keys(ctx.params.query)) {
                if ((_d = (_c = (_b = this.settings) === null || _b === void 0 ? void 0 : _b.fields) === null || _c === void 0 ? void 0 : _c[key]) === null || _d === void 0 ? void 0 : _d.geomFilterFn) {
                    const field = this.settings.fields[key];
                    if (typeof field.geomFilterFn === 'function') {
                        ctx.params.query[key] = yield field.geomFilterFn({
                            value: ctx.params.query[key],
                            field: field,
                            query: ctx.params.query,
                        });
                    }
                }
            }
            return ctx;
        });
    }
    function _validateGeomFields(ctx) {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            const throwErrorFn = (field, value, message) => {
                throw new moleculer_1.Errors.ValidationError(message || 'Parameters validation error!', 'VALIDATION_ERROR', {
                    field,
                    value,
                });
            };
            if ((_a = this.settings) === null || _a === void 0 ? void 0 : _a.fields) {
                for (const key of Object.keys(this.settings.fields)) {
                    const field = this.settings.fields[key];
                    if ((_b = field === null || field === void 0 ? void 0 : field.geom) === null || _b === void 0 ? void 0 : _b.validate) {
                        const fieldName = (field === null || field === void 0 ? void 0 : field.name) || key;
                        const value = ctx.params[key];
                        const args = {
                            value,
                            field,
                            ctx,
                            params: ctx.params,
                        };
                        let res = true;
                        if (typeof field.geom.validate === 'function') {
                            res = yield field.geom.validate.call(this, args);
                        }
                        else if (typeof field.geom.validate === 'string') {
                            res = yield this[field.geom.validate](args);
                        }
                        if (res !== true) {
                            throwErrorFn(fieldName, value, res);
                        }
                    }
                }
            }
            return ctx;
        });
    }
    function _getFeatureCollectionFromGeom(ctx) {
        var _a, _b;
        return __awaiter(this, void 0, void 0, function* () {
            const adapter = yield this.getAdapter(ctx);
            const table = adapter.getTable();
            const { id, field } = ctx.params;
            let { properties } = ctx.params;
            const multi = Array.isArray(id);
            const query = table.select('id', table.client.raw((0, queries_1.asGeoJsonQuery)(field, 'geom', opts.srid, {
                digits: ((_a = opts === null || opts === void 0 ? void 0 : opts.geojson) === null || _a === void 0 ? void 0 : _a.maxDecimalDigits) || 0,
                options: ((_b = opts === null || opts === void 0 ? void 0 : opts.geojson) === null || _b === void 0 ? void 0 : _b.options) || 0,
            })));
            if (Array.isArray(properties)) {
                properties = properties.reduce((acc, p) => (Object.assign(Object.assign({}, acc), { [p]: p })), {});
            }
            if (properties) {
                Object.keys(properties).forEach((key) => {
                    table.select(`${properties[key]} as ${key}`);
                });
            }
            query[multi ? 'whereIn' : 'where']('id', id);
            const res = yield query;
            const result = res.reduce((acc, item) => {
                let itemProperties = null;
                if (properties && Object.keys(properties).length) {
                    itemProperties = Object.keys(properties).reduce((acc, key) => (Object.assign(Object.assign({}, acc), { [key]: item[key] })), {});
                }
                if (!item.geom)
                    return acc;
                acc[`${item.id}`] = GeoJSON.parse(Object.assign(Object.assign({}, item.geom), { properties: itemProperties }));
                return acc;
            }, {});
            if (!multi)
                return result[`${id}`];
            return result;
        });
    }
    function _getGeometryArea(ctx) {
        return __awaiter(this, void 0, void 0, function* () {
            const adapter = yield this.getAdapter(ctx);
            const table = adapter.getTable();
            const { id, field, asField } = ctx.params;
            const multi = Array.isArray(id);
            const query = table.select('id', table.client.raw((0, queries_1.areaQuery)(field, asField || 'area', opts.srid)));
            query[multi ? 'whereIn' : 'where']('id', id);
            const res = yield query;
            const result = res.reduce((acc, item) => {
                acc[`${item.id}`] = Number(Number(item.area).toFixed(2));
                return acc;
            }, {});
            if (!multi)
                return result[`${id}`];
            return result;
        });
    }
    function parseGeom(ctx, geom) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!geom)
                return;
            const result = GeoJSON.validate(geom);
            if (!result.valid)
                return;
            const adapter = yield this.getAdapter(ctx);
            const geometries = GeoJSON.getGeometries(geom);
            const data = yield adapter.client
                .select(adapter.client.raw(`${(0, queries_1.geometriesAsTextQuery)(geometries, opts.srid)} as geom`))
                .first();
            return { geom: data === null || data === void 0 ? void 0 : data.geom };
        });
    }
    function setGeomFn({ ctx, value }) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!value)
                return value;
            const result = yield this.parseGeom(ctx, value);
            if (!(result === null || result === void 0 ? void 0 : result.geom))
                return value;
            return result.geom;
        });
    }
    function populateFn(field, key) {
        var _a;
        return {
            keyField: 'id',
            handler: PopulateHandlerFn(`${this.name}._getFeatureCollectionFromGeom`),
            params: {
                properties: (_a = field.geom) === null || _a === void 0 ? void 0 : _a.properties,
                field: field.columnName || key,
            },
        };
    }
    function populateAreaFn(field, key) {
        return {
            keyField: 'id',
            handler: PopulateHandlerFn(`${this.name}._getGeometryArea`),
            params: {
                field: field.geom.field || key,
                asField: key,
            },
        };
    }
    function geomFilterFn({ value, field }) {
        const query = (0, queries_1.intersectsQuery)(field.columnName || field.name, (0, utils_1.parseToJsonIfNeeded)(value), opts.srid);
        if (!query)
            return;
        return {
            $raw: query,
        };
    }
    function _geomValidateFn({ entity, root, field }) {
        var _a, _b, _c;
        const value = root[field.name];
        if (!value)
            return true;
        if (!((_a = field === null || field === void 0 ? void 0 : field.geom) === null || _a === void 0 ? void 0 : _a.multi)) {
            const features = GeoJSON.getFeatures(value);
            if ((features === null || features === void 0 ? void 0 : features.length) > 1) {
                return 'Feature collection accepts only one feature';
            }
        }
        if ((_c = (_b = field === null || field === void 0 ? void 0 : field.geom) === null || _b === void 0 ? void 0 : _b.types) === null || _c === void 0 ? void 0 : _c.length) {
            const result = GeoJSON.validateGeometryTypes(field.geom.types, value);
            if (!result.valid)
                return `Invalid geometry types. Availble - ${field.geom.types.join(',')}`;
        }
        const result = GeoJSON.validate(value);
        if (!result.valid) {
            return result.error;
        }
        return true;
    }
    function applyGeomToField(field, key) {
        var _a;
        const type = ((_a = field === null || field === void 0 ? void 0 : field.geom) === null || _a === void 0 ? void 0 : _a.type) || 'geom';
        if (type === 'geom') {
            field.populate = populateFn.call(this, field, key);
            field.set = setGeomFn;
            field.geomFilterFn = geomFilterFn;
            field.validate = '_geomValidateFn';
        }
        else if (type === 'area') {
            field.populate = populateAreaFn.call(this, field, key);
        }
        else {
            throw new Error(`"${type}" is not supported`);
        }
    }
    const schema = {
        hooks: {
            before: {
                list: '_applyGeomFilterFunction',
                find: '_applyGeomFilterFunction',
                create: '_validateGeomFields',
                update: '_validateGeomFields',
                replace: '_validateGeomFields',
            },
        },
        methods: {
            _getPropertiesFromFeatureCollection,
            _applyGeomFilterFunction,
            _validateGeomFields,
            _geomValidateFn,
            parseGeom,
        },
        actions: {
            _getFeatureCollectionFromGeom,
            _getGeometryArea,
        },
        started() {
            const keys = Object.keys(this.settings.fields).filter((key) => { var _a; return (_a = this.settings.fields[key]) === null || _a === void 0 ? void 0 : _a.geom; });
            if (!(keys === null || keys === void 0 ? void 0 : keys.length))
                return;
            keys.forEach((key) => {
                const field = this.settings.fields[key];
                if (typeof field.geom !== 'object') {
                    field.geom = {
                        type: 'geom',
                        multi: false,
                    };
                }
                applyGeomToField.call(this, field, key);
            });
        },
    };
    return schema;
}
exports.PostgisMixin = PostgisMixin;
//# sourceMappingURL=mixin.js.map