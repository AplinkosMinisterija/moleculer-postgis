import { Context } from 'moleculer';
import * as GeoJSON from 'geojsonjs';
import { GenericObject } from './utils';
export declare function PopulateHandlerFn(action: string): (ctx: Context, values: any[], docs: any[], field: any) => Promise<any[]>;
export declare function PostgisMixin(opts?: {
    srid?: number;
    geojson?: {
        maxDecimalDigits?: number;
        options?: number;
    };
}): {
    hooks: {
        before: {
            list: string;
            find: string;
            create: string;
            update: string;
            replace: string;
        };
    };
    methods: {
        _getPropertiesFromFeatureCollection: (geom: GeoJSON.FeatureCollection, property?: string) => any[];
        _applyGeomFilterFunction: (ctx: Context<{
            query: {
                [key: string]: any;
            };
        }, {}, import("moleculer").GenericObject>) => Promise<Context<{
            query: {
                [key: string]: any;
            };
        }, {}, import("moleculer").GenericObject>>;
        _validateGeomFields: (ctx: Context<{
            [key: string]: any;
        }, {}, import("moleculer").GenericObject>) => Promise<Context<{
            [key: string]: any;
        }, {}, import("moleculer").GenericObject>>;
        _geomValidateFn: ({ entity, root, field }: any) => string | true;
        parseGeom: (ctx: Context, geom: GeoJSON.FeatureCollection) => Promise<{
            geom: any;
        }>;
    };
    actions: {
        _getFeatureCollectionFromGeom: (ctx: Context<{
            id: number | number[];
            field?: string;
            properties?: string[] | GenericObject<string>;
        }>) => Promise<GeoJSON.FeatureCollection>;
        _getGeometryArea: (ctx: Context<{
            id: number | number[];
            field?: string;
            asField?: string;
        }>) => Promise<any>;
    };
    started(): void;
};
