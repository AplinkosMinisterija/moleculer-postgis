export type GenericObject<T> = {
    [key: string]: T;
};
export declare function parseToJsonIfNeeded(query: GenericObject<any> | string): GenericObject<any>;
