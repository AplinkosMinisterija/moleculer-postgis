"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.intersectsQuery = exports.geomFromText = exports.geometriesAsTextQuery = exports.asGeoJsonQuery = exports.distanceQuery = exports.areaQuery = void 0;
const geojsonjs_1 = require("geojsonjs");
const lodash_1 = require("lodash");
const defaultField = '"geom"';
function transform(field, srid) {
    if (!srid)
        return field;
    return `ST_Transform(${field || defaultField}, ${srid})`;
}
function areaQuery(field, as, srid) {
    field = transform(field, srid);
    const value = `ROUND(ST_Area(${field}))`;
    return `${value} as ${as || 'area'}`;
}
exports.areaQuery = areaQuery;
function distanceQuery(field1, field2, as, srid) {
    field1 = transform(field1, srid);
    field2 = transform(field2, srid);
    return `ROUND(ST_Distance(${field1}, ${field2})) as ${as || 'distance'}`;
}
exports.distanceQuery = distanceQuery;
function asGeoJsonQuery(field, as, srid, opts) {
    const transformedField = transform(field, srid);
    let query = `${transformedField}`;
    if ((0, lodash_1.isNumber)(opts === null || opts === void 0 ? void 0 : opts.digits) && (0, lodash_1.isNumber)(opts === null || opts === void 0 ? void 0 : opts.options)) {
        query = `${query}, ${opts.digits}, ${opts.options}`;
    }
    return `ST_AsGeoJSON(${query})::json as ${as || field}`;
}
exports.asGeoJsonQuery = asGeoJsonQuery;
function geometriesAsTextQuery(geometry, srid) {
    if (Array.isArray(geometry) && geometry.length === 1) {
        geometry = geometry[0];
    }
    const escaped = JSON.stringify(geometry).replace(/'/g, "''");
    let result = `'${escaped}'`;
    const multi = Array.isArray(geometry);
    if (multi) {
        result = `JSON_ARRAY_ELEMENTS(${result})`;
    }
    const applyTransform = !multi
        ? !!geometry.crs
        : geometry.every((g) => !!g.crs);
    result = `ST_GeomFromGeoJSON(${result})`;
    if (applyTransform && srid) {
        result = transform(result, srid);
    }
    if (multi) {
        result = `ST_Collect(ARRAY(SELECT ${result}))`;
    }
    return `ST_AsText(${result})`;
}
exports.geometriesAsTextQuery = geometriesAsTextQuery;
function geomFromText(text, srid) {
    if (!srid)
        return `ST_GeomFromText(${text})`;
    return `ST_GeomFromText(${text}, ${srid})`;
}
exports.geomFromText = geomFromText;
function intersectsQuery(field, geom, srid) {
    const geometries = (0, geojsonjs_1.getGeometries)(geom);
    if (!geometries.length)
        return;
    field = transform(field, srid);
    const query = geometriesAsTextQuery(geometries);
    const field2 = geomFromText(query, srid);
    return `ST_intersects(${field || defaultField}, ${field2 || defaultField})`;
}
exports.intersectsQuery = intersectsQuery;
//# sourceMappingURL=queries.js.map