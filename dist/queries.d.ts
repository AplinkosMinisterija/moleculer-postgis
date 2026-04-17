import { AllTypes, Geometry as GeometryObject } from 'geojsonjs';
type Geometry = GeometryObject & {
    crs?: {
        type?: string;
        properties: {
            [key: string]: any;
        };
    };
};
export declare function areaQuery(field: string, as?: string, srid?: number): string;
export declare function distanceQuery(field1: string, field2: string, as?: string, srid?: number): string;
export declare function asGeoJsonQuery(field: string, as?: string, srid?: number, opts?: {
    digits: number;
    options: number;
}): string;
export declare function geometriesAsTextQuery(geometry: Geometry | Geometry[], srid?: number): string;
export declare function geomFromText(text: string, srid?: number): string;
export declare function intersectsQuery(field: string, geom: AllTypes, srid?: number): string;
export {};
